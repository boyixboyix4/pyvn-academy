/// <reference lib="webworker" />

import astReviewPySource from '../python/ast_review.py?raw';
import graderPySource from '../python/grader.py?raw';
import tracerPySource from '../python/tracer.py?raw';
import viErrorsPySource from '../python/vi_errors.py?raw';
import { OutputBatcher } from './outputBatcher';
import {
  DEFAULT_TRACE_MAX_STEPS,
  PYODIDE_INDEX_URL,
  PYODIDE_MJS_URL,
  SIGINT_SIGNAL,
  SLEEP_SLICE_MS,
  STDIN_CTRL_CANCELLED,
  STDIN_CTRL_IDLE,
  STDIN_CTRL_READY,
  type AstReviewResult,
  type GradeResult,
  type MainToWorkerMessage,
  type TraceResult,
  type VfsMode,
  type ViErrorInfo,
  type WorkerToMainMessage,
} from './protocol';

interface PyodideFS {
  mkdirTree: (path: string) => void;
  writeFile: (
    path: string,
    data: string | Uint8Array,
    opts?: { encoding?: string },
  ) => void;
  readdir: (path: string) => string[];
  unlink: (path: string) => void;
  stat: (path: string) => { mode: number };
  isDir: (mode: number) => boolean;
  mount: (type: unknown, opts: Record<string, unknown>, mountpoint: string) => void;
  syncfs: (populate: boolean, callback: (err: unknown) => void) => void;
  filesystems: {
    IDBFS?: unknown;
  };
}

interface PyodideInstance {
  FS: PyodideFS;
  globals: {
    set: (key: string, value: unknown) => void;
  };
  runPython: (code: string) => unknown;
  runPythonAsync: (code: string) => Promise<unknown>;
  setInterruptBuffer: (buffer: Uint8Array) => void;
  checkInterrupt: () => void;
  setStdout: (options: { write: (buffer: Uint8Array) => number; isatty?: boolean }) => void;
  setStderr: (options: { write: (buffer: Uint8Array) => number; isatty?: boolean }) => void;
  setStdin: (options: { stdin: () => string | null | undefined; isatty?: boolean }) => void;
  registerJsModule: (name: string, module: Record<string, unknown>) => void;
}

interface PyodideModule {
  loadPyodide: (config: { indexURL: string }) => Promise<PyodideInstance>;
}

const workerScope = self as DedicatedWorkerGlobalScope;
const textDecoder = new TextDecoder('utf-8');

let pyodide: PyodideInstance | null = null;
let isCrossOriginIsolated = false;
let interruptView: Uint8Array | null = null;
let stdinControlView: Int32Array | null = null;
let stdinDataView: Uint8Array | null = null;
let sleepWaitView: Int32Array | null = null;
let idbfsMounted = false;

let activeRunId = 0;
let preloadedStdinQueue: string[] = [];

function postWorkerMessage(msg: WorkerToMainMessage): void {
  workerScope.postMessage(msg);
}

const batcher = new OutputBatcher({
  onFlush: (entries, truncated) => {
    postWorkerMessage({
      type: 'output',
      runId: activeRunId,
      entries,
      truncated,
    });
  },
});

function createStreamWriter(stream: 'stdout' | 'stderr') {
  return (buffer: Uint8Array): number => {
    const text = textDecoder.decode(buffer, { stream: false });
    batcher.push(stream, text);
    return buffer.byteLength;
  };
}

function readStdinInteractive(): string | null {
  batcher.flush();

  if (isCrossOriginIsolated && stdinControlView && stdinDataView) {
    Atomics.store(stdinControlView, 0, STDIN_CTRL_IDLE);
    postWorkerMessage({ type: 'stdin_request', runId: activeRunId });

    while (true) {
      if (interruptView && Atomics.load(interruptView, 0) === SIGINT_SIGNAL) {
        pyodide?.checkInterrupt();
        return null;
      }

      const waitResult = Atomics.wait(
        stdinControlView,
        0,
        STDIN_CTRL_IDLE,
        SLEEP_SLICE_MS,
      );

      if (waitResult === 'timed-out') {
        continue;
      }

      const state = Atomics.load(stdinControlView, 0);
      if (state === STDIN_CTRL_CANCELLED) {
        Atomics.store(stdinControlView, 0, STDIN_CTRL_IDLE);
        pyodide?.checkInterrupt();
        return null;
      }

      if (state === STDIN_CTRL_READY) {
        const byteLength = Atomics.load(stdinControlView, 1);
        const copiedBytes = new Uint8Array(byteLength);
        copiedBytes.set(stdinDataView.subarray(0, byteLength));
        Atomics.store(stdinControlView, 0, STDIN_CTRL_IDLE);
        return textDecoder.decode(copiedBytes);
      }
    }
  }

  if (preloadedStdinQueue.length > 0) {
    const nextLine = preloadedStdinQueue.shift() ?? '';
    batcher.push('stdin', `${nextLine}\n`);
    batcher.flush();
    return nextLine;
  }

  batcher.push(
    'system',
    '\n[Chế độ dự phòng stdin] Không còn dòng dữ liệu đầu vào chuẩn bị sẵn cho lệnh input(). Hãy nhập thêm các dòng đầu vào trước khi chạy lại.\n',
  );
  batcher.flush();
  return null;
}

function sleepSecondsSliced(seconds: number): void {
  batcher.flush();
  if (!Number.isFinite(seconds) || seconds <= 0) {
    pyodide?.checkInterrupt();
    return;
  }

  const deadline = performance.now() + seconds * 1000;

  while (true) {
    pyodide?.checkInterrupt();

    const remainingMs = deadline - performance.now();
    if (remainingMs <= 0) {
      break;
    }

    const sliceMs = Math.min(SLEEP_SLICE_MS, Math.ceil(remainingMs));

    if (sleepWaitView) {
      Atomics.wait(sleepWaitView, 0, 0, sliceMs);
    } else {
      const sliceEnd = performance.now() + sliceMs;
      while (performance.now() < sliceEnd) {
        // Busy-wait fallback when SharedArrayBuffer is unavailable
      }
    }
  }

  pyodide?.checkInterrupt();
}

function httpGetJsonSync(url: string): string {
  if (typeof url !== 'string' || !url.startsWith('https://')) {
    return JSON.stringify({
      status: 400,
      json: null,
      error: 'Chỉ hỗ trợ gọi HTTPS URL công khai từ trình duyệt.',
    });
  }
  try {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', url, false);
    xhr.withCredentials = false;
    xhr.send();
    if (xhr.status >= 200 && xhr.status < 300) {
      return JSON.stringify({
        status: xhr.status,
        json: JSON.parse(xhr.responseText),
        error: null,
      });
    }
    return JSON.stringify({
      status: xhr.status,
      json: null,
      error: `HTTP ${xhr.status}`,
    });
  } catch (err) {
    return JSON.stringify({
      status: 0,
      json: null,
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

function syncWorkspaceFiles(
  instance: PyodideInstance,
  files: Record<string, string> | undefined,
  vfsMode: VfsMode,
): string {
  const rootDir =
    vfsMode === 'idbfs' && idbfsMounted ? '/persistent' : '/workspace';
  instance.FS.mkdirTree(rootDir);

  if (rootDir === '/workspace') {
    // Clean ephemeral MEMFS directory before every run
    for (const entry of instance.FS.readdir(rootDir)) {
      if (entry === '.' || entry === '..') continue;
      const fullPath = `${rootDir}/${entry}`;
      try {
        const stat = instance.FS.stat(fullPath);
        if (!instance.FS.isDir(stat.mode)) {
          instance.FS.unlink(fullPath);
        }
      } catch {
        // Ignore cleanup errors on already-removed entries
      }
    }
  }

  if (files) {
    for (const [rawName, content] of Object.entries(files)) {
      const sanitized = rawName.replace(/^\/+/, '').replace(/\.\./g, '');
      if (!sanitized) continue;
      const targetPath = `${rootDir}/${sanitized}`;
      const lastSlash = targetPath.lastIndexOf('/');
      if (lastSlash > 0) {
        instance.FS.mkdirTree(targetPath.slice(0, lastSlash));
      }
      instance.FS.writeFile(targetPath, content, { encoding: 'utf8' });
    }
  }

  return rootDir;
}

async function mountIdbfsIfAvailable(instance: PyodideInstance): Promise<void> {
  if (idbfsMounted || !instance.FS.filesystems?.IDBFS) return;
  try {
    instance.FS.mkdirTree('/persistent');
    instance.FS.mount(
      instance.FS.filesystems.IDBFS,
      { autoPersist: true },
      '/persistent',
    );
    await new Promise<void>((resolve) => {
      instance.FS.syncfs(true, () => resolve());
    });
    idbfsMounted = true;
  } catch {
    idbfsMounted = false;
  }
}

async function initializePyodide(
  msg: Extract<MainToWorkerMessage, { type: 'init' }>,
): Promise<void> {
  isCrossOriginIsolated = msg.isCrossOriginIsolated;

  if (msg.interruptBuffer) {
    interruptView = new Uint8Array(msg.interruptBuffer);
  }
  if (msg.stdinControlBuffer) {
    stdinControlView = new Int32Array(msg.stdinControlBuffer);
  }
  if (msg.stdinDataBuffer) {
    stdinDataView = new Uint8Array(msg.stdinDataBuffer);
  }
  if (isCrossOriginIsolated && typeof SharedArrayBuffer !== 'undefined') {
    sleepWaitView = new Int32Array(new SharedArrayBuffer(4));
  }

  postWorkerMessage({
    type: 'status',
    status: 'loading',
    messageVi: 'Đang tải môi trường Python 3.14 (Pyodide WebAssembly)...',
  });

  try {
    const pyodideMod = (await import(
      /* @vite-ignore */ PYODIDE_MJS_URL
    )) as PyodideModule;

    pyodide = await pyodideMod.loadPyodide({
      indexURL: PYODIDE_INDEX_URL,
    });

    if (interruptView) {
      pyodide.setInterruptBuffer(interruptView);
    }

    pyodide.setStdout({ write: createStreamWriter('stdout'), isatty: false });
    pyodide.setStderr({ write: createStreamWriter('stderr'), isatty: false });
    pyodide.setStdin({ stdin: readStdinInteractive, isatty: false });

    pyodide.registerJsModule('_pyvn_runtime', {
      sleep_s: sleepSecondsSliced,
      http_get_json: httpGetJsonSync,
    });

    // Install internal pedagogical Python library into /pyvn_lib
    pyodide.FS.mkdirTree('/pyvn_lib');
    pyodide.FS.mkdirTree('/workspace');
    pyodide.FS.writeFile('/pyvn_lib/vi_errors.py', viErrorsPySource, {
      encoding: 'utf8',
    });
    pyodide.FS.writeFile('/pyvn_lib/grader.py', graderPySource, {
      encoding: 'utf8',
    });
    pyodide.FS.writeFile('/pyvn_lib/tracer.py', tracerPySource, {
      encoding: 'utf8',
    });
    pyodide.FS.writeFile('/pyvn_lib/ast_review.py', astReviewPySource, {
      encoding: 'utf8',
    });
    pyodide.FS.writeFile(
      '/pyvn_lib/pyvn_http.py',
      `"""Cầu nối gọi REST API HTTPS thật trực tiếp từ Pyodide Web Worker."""
import json as _json
import _pyvn_runtime

def get_json(url: str) -> dict:
    raw = _pyvn_runtime.http_get_json(str(url))
    return _json.loads(raw)
`,
      { encoding: 'utf8' },
    );

    await mountIdbfsIfAvailable(pyodide);

    pyodide.runPython(`
import importlib
import json as _json
import os as _os
import sys as _sys
import time as _time
import _pyvn_runtime

if "/pyvn_lib" not in _sys.path:
    _sys.path.insert(0, "/pyvn_lib")

import vi_errors as _vi_errors
import grader as _grader
import tracer as _tracer
import ast_review as _ast_review

def _pyvn_sleep(seconds):
    if seconds < 0:
        raise ValueError("sleep length must be non-negative")
    _pyvn_runtime.sleep_s(float(seconds))

_time.sleep = _pyvn_sleep
_PYVN_PYTHON_VERSION = f"{_sys.version_info.major}.{_sys.version_info.minor}.{_sys.version_info.micro}"

def _pyvn_exec_with_vi_error(source_code, workdir):
    _os.chdir(workdir)
    if workdir not in _sys.path:
        _sys.path.insert(0, workdir)
    importlib.invalidate_caches()
    user_ns = {"__name__": "__main__"}
    try:
        compiled = compile(source_code, "main.py", "exec")
        exec(compiled, user_ns)
        return _json.dumps({"ok": True}, ensure_ascii=False)
    except KeyboardInterrupt:
        return _json.dumps({"ok": False, "interrupted": True}, ensure_ascii=False)
    except BaseException as exc:
        info = _vi_errors.translate_exception(exc, source_code)
        return _json.dumps({"ok": False, "interrupted": False, "viError": info}, ensure_ascii=False)
`);

    const pythonVersion = String(pyodide.runPython('_PYVN_PYTHON_VERSION'));

    postWorkerMessage({
      type: 'status',
      status: 'ready',
      messageVi: `Python ${pythonVersion} đã sẵn sàng`,
      pythonVersion,
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    postWorkerMessage({
      type: 'status',
      status: 'error',
      messageVi: `Không thể tải Pyodide: ${detail}`,
    });
  }
}

async function handleRun(
  msg: Extract<MainToWorkerMessage, { type: 'run' }>,
): Promise<void> {
  if (!pyodide) {
    postWorkerMessage({
      type: 'done',
      runId: msg.runId,
      durationMs: 0,
      error: 'Môi trường Python chưa sẵn sàng. Vui lòng đợi tải xong.',
    });
    return;
  }

  activeRunId = msg.runId;
  preloadedStdinQueue = [...(msg.preloadedStdinLines ?? [])];
  batcher.reset();

  if (interruptView) {
    Atomics.store(interruptView, 0, 0);
  }
  if (stdinControlView) {
    Atomics.store(stdinControlView, 0, STDIN_CTRL_IDLE);
  }

  const startedAt = performance.now();
  const workdir = syncWorkspaceFiles(
    pyodide,
    msg.files,
    msg.vfsMode ?? 'memfs',
  );

  const usesTopLevelAsync =
    /\bawait\s+/.test(msg.code) && !/\basyncio\.run\s*\(/.test(msg.code);

  try {
    pyodide.globals.set('_pyvn_user_source', msg.code);
    pyodide.globals.set('_pyvn_workdir', workdir);

    let rawOutcome: string;
    if (usesTopLevelAsync) {
      pyodide.runPython(`
_os.chdir(_pyvn_workdir)
if _pyvn_workdir not in _sys.path:
    _sys.path.insert(0, _pyvn_workdir)
importlib.invalidate_caches()
`);
      await pyodide.runPythonAsync(msg.code);
      rawOutcome = JSON.stringify({ ok: true });
    } else {
      rawOutcome = String(
        pyodide.runPython(
          '_pyvn_exec_with_vi_error(_pyvn_user_source, _pyvn_workdir)',
        ),
      );
    }
    batcher.flush();

    const parsed = JSON.parse(rawOutcome) as {
      ok: boolean;
      interrupted?: boolean;
      viError?: ViErrorInfo;
    };

    if (parsed.ok) {
      postWorkerMessage({
        type: 'done',
        runId: msg.runId,
        durationMs: Math.round(performance.now() - startedAt),
      });
      return;
    }

    if (parsed.interrupted) {
      batcher.push('system', '\n[Đã dừng chương trình theo yêu cầu người dùng.]\n');
      batcher.flush();
      postWorkerMessage({
        type: 'done',
        runId: msg.runId,
        durationMs: Math.round(performance.now() - startedAt),
        interrupted: true,
      });
      return;
    }

    if (parsed.viError) {
      const formatted = `[${parsed.viError.errorType}] ${parsed.viError.locationVi}\n• Nguyên nhân: ${parsed.viError.causeVi}\n• Gợi ý sửa: ${parsed.viError.suggestionVi}\n`;
      batcher.push('stderr', formatted);
      batcher.flush();
    }

    postWorkerMessage({
      type: 'done',
      runId: msg.runId,
      durationMs: Math.round(performance.now() - startedAt),
      error: parsed.viError?.causeVi,
      viError: parsed.viError,
    });
  } catch (err) {
    batcher.flush();
    const errorMessage = err instanceof Error ? err.message : String(err);
    const interrupted =
      errorMessage.includes('KeyboardInterrupt') ||
      (interruptView !== null && Atomics.load(interruptView, 0) === SIGINT_SIGNAL);

    if (interrupted) {
      batcher.push('system', '\n[Đã dừng chương trình theo yêu cầu người dùng.]\n');
      batcher.flush();
    } else {
      batcher.push('stderr', `${errorMessage}\n`);
      batcher.flush();
    }

    postWorkerMessage({
      type: 'done',
      runId: msg.runId,
      durationMs: Math.round(performance.now() - startedAt),
      interrupted,
      error: interrupted ? undefined : errorMessage,
    });
  } finally {
    if (interruptView) {
      Atomics.store(interruptView, 0, 0);
    }
  }
}

function handleGrade(
  msg: Extract<MainToWorkerMessage, { type: 'grade' }>,
): void {
  if (!pyodide) {
    return;
  }

  activeRunId = msg.runId;
  if (interruptView) {
    Atomics.store(interruptView, 0, 0);
  }

  const startedAt = performance.now();
  try {
    const payload = JSON.stringify({
      userSource: msg.code,
      challenge: msg.challenge,
      extraFiles: msg.files ?? {},
    });
    pyodide.globals.set('_pyvn_grade_payload', payload);
    const rawResult = String(
      pyodide.runPython(`
_p = _json.loads(_pyvn_grade_payload)
_res = _grader.grade_submission(
    user_source=_p["userSource"],
    challenge_spec=_p["challenge"],
    extra_files=_p.get("extraFiles"),
)
_json.dumps(_res, ensure_ascii=False)
`),
    );
    const result = JSON.parse(rawResult) as GradeResult;
    postWorkerMessage({
      type: 'grade_result',
      runId: msg.runId,
      durationMs: Math.round(performance.now() - startedAt),
      result,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    postWorkerMessage({
      type: 'grade_result',
      runId: msg.runId,
      durationMs: Math.round(performance.now() - startedAt),
      result: {
        passed: false,
        passedCount: 0,
        totalCount: msg.challenge.testCases.length,
        astErrors: [`Lỗi hệ thống chấm bài: ${message}`],
        results: [],
        pep8Warnings: [],
      },
    });
  }
}

function handleTrace(
  msg: Extract<MainToWorkerMessage, { type: 'trace' }>,
): void {
  if (!pyodide) {
    return;
  }

  activeRunId = msg.runId;
  if (interruptView) {
    Atomics.store(interruptView, 0, 0);
  }

  const startedAt = performance.now();
  try {
    const payload = JSON.stringify({
      userSource: msg.code,
      stdinLines: msg.stdinLines ?? [],
      maxSteps: msg.maxSteps ?? DEFAULT_TRACE_MAX_STEPS,
    });
    pyodide.globals.set('_pyvn_trace_payload', payload);
    const rawResult = String(
      pyodide.runPython(`
_tp = _json.loads(_pyvn_trace_payload)
_tres = _tracer.trace_execution(
    user_source=_tp["userSource"],
    stdin_lines=_tp.get("stdinLines"),
    max_steps=_tp.get("maxSteps", 1000),
)
_json.dumps(_tres, ensure_ascii=False)
`),
    );
    const result = JSON.parse(rawResult) as TraceResult;
    postWorkerMessage({
      type: 'trace_result',
      runId: msg.runId,
      durationMs: Math.round(performance.now() - startedAt),
      result,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    postWorkerMessage({
      type: 'trace_result',
      runId: msg.runId,
      durationMs: Math.round(performance.now() - startedAt),
      result: {
        ok: false,
        steps: [],
        truncated: false,
        error: {
          errorType: 'RuntimeError',
          line: null,
          locationVi: 'Trình trực quan hóa',
          causeVi: message,
          suggestionVi: 'Hãy kiểm tra lại mã nguồn và chạy thử lại.',
          rawMessage: message,
          traceback: message,
        },
      },
    });
  }
}

function handleReview(
  msg: Extract<MainToWorkerMessage, { type: 'review' }>,
): void {
  if (!pyodide) {
    postWorkerMessage({
      type: 'review_result',
      runId: msg.runId,
      durationMs: 0,
      result: {
        ok: false,
        errorVi: 'Môi trường Python chưa sẵn sàng để phân tích AST.',
        userSloc: 0,
        solutionSloc: 0,
        userMaxNesting: 0,
        solutionMaxNesting: 0,
        pythonicTips: [],
        pep8Hints: [],
        matchedTechniques: [],
      },
    });
    return;
  }

  const startedAt = performance.now();
  try {
    const payload = JSON.stringify({
      userCode: msg.userCode,
      solutionCode: msg.solutionCode,
      meta: msg.meta ?? {},
    });
    pyodide.globals.set('_pyvn_review_payload', payload);
    const rawResult = String(
      pyodide.runPython(`
_rp = _json.loads(_pyvn_review_payload)
_rm = _rp.get("meta") or {}
_rres = _ast_review.review_code_pythonic(
    user_source=_rp["userCode"],
    solution_source=_rp["solutionCode"],
    grade_passed=_rm.get("gradePassed", True),
    strict_stdout=_rm.get("strictStdout", True),
    passed_count=_rm.get("passedCount"),
    total_count=_rm.get("totalCount"),
)
_json.dumps(_rres, ensure_ascii=False)
`),
    );
    const result = JSON.parse(rawResult) as AstReviewResult;
    postWorkerMessage({
      type: 'review_result',
      runId: msg.runId,
      durationMs: Math.round(performance.now() - startedAt),
      result,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    postWorkerMessage({
      type: 'review_result',
      runId: msg.runId,
      durationMs: Math.round(performance.now() - startedAt),
      result: {
        ok: false,
        errorVi: `Lỗi phân tích AST: ${message}`,
        userSloc: 0,
        solutionSloc: 0,
        userMaxNesting: 0,
        solutionMaxNesting: 0,
        pythonicTips: [],
        pep8Hints: [],
        matchedTechniques: [],
      },
    });
  }
}

workerScope.onmessage = (event: MessageEvent<MainToWorkerMessage>) => {
  const msg = event.data;
  if (msg.type === 'init') {
    void initializePyodide(msg);
  } else if (msg.type === 'run') {
    void handleRun(msg);
  } else if (msg.type === 'grade') {
    handleGrade(msg);
  } else if (msg.type === 'trace') {
    handleTrace(msg);
  } else if (msg.type === 'review') {
    handleReview(msg);
  }
};
