import { useCallback, useEffect, useRef, useState } from 'react';
import type { LessonSpec } from '../types/lesson';
import {
  DEFAULT_TRACE_MAX_STEPS,
  SIGINT_SIGNAL,
  STDIN_CTRL_CANCELLED,
  STDIN_CTRL_IDLE,
  STDIN_CTRL_READY,
  STDIN_DATA_BYTES,
  STOP_FORCE_TERMINATE_MS,
  type AstReviewResult,
  type GradeResult,
  type MainToWorkerMessage,
  type OutputEntry,
  type PyodideStatus,
  type TraceResult,
  type VfsMode,
  type ViErrorInfo,
  type WorkerToMainMessage,
} from '../workers/protocol';

export interface RunCodeOptions {
  preloadedStdinLines?: string[];
  files?: Record<string, string>;
  vfsMode?: VfsMode;
}

export interface PythonRunnerState {
  status: PyodideStatus;
  statusMessageVi: string;
  pythonVersion: string | null;
  isRunning: boolean;
  isGrading: boolean;
  isTracing: boolean;
  isReviewing: boolean;
  waitingForInput: boolean;
  isCrossOriginIsolated: boolean;
  outputs: OutputEntry[];
  lastDurationMs: number | null;
  lastViError: ViErrorInfo | null;
  gradeResult: GradeResult | null;
  traceResult: TraceResult | null;
  reviewResult: AstReviewResult | null;
  runCode: (
    code: string,
    preloadedStdinOrOptions?: string[] | RunCodeOptions,
  ) => void;
  gradeCode: (
    code: string,
    challenge: LessonSpec['codingChallenge'],
    files?: Record<string, string>,
  ) => void;
  traceCode: (
    code: string,
    stdinLines?: string[],
    maxSteps?: number,
  ) => void;
  reviewCode: (
    userCode: string,
    solutionCode: string,
    meta?: {
      gradePassed?: boolean;
      strictStdout?: boolean;
      passedCount?: number;
      totalCount?: number;
    },
  ) => void;
  submitStdin: (line: string) => void;
  stopExecution: () => void;
  restartWorker: () => void;
  clearOutput: () => void;
  clearResults: () => void;
}

const textEncoder = new TextEncoder();

function supportsSharedArrayBuffer(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.crossOriginIsolated === true &&
    typeof SharedArrayBuffer !== 'undefined' &&
    typeof Atomics !== 'undefined'
  );
}

export function usePythonRunner(): PythonRunnerState {
  const isCrossOriginIsolated = supportsSharedArrayBuffer();

  const [status, setStatus] = useState<PyodideStatus>('loading');
  const [statusMessageVi, setStatusMessageVi] = useState<string>(
    'Đang khởi tạo Web Worker Python 3.14...',
  );
  const [pythonVersion, setPythonVersion] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isGrading, setIsGrading] = useState<boolean>(false);
  const [isTracing, setIsTracing] = useState<boolean>(false);
  const [isReviewing, setIsReviewing] = useState<boolean>(false);
  const [waitingForInput, setWaitingForInput] = useState<boolean>(false);
  const [outputs, setOutputs] = useState<OutputEntry[]>([]);
  const [lastDurationMs, setLastDurationMs] = useState<number | null>(null);
  const [lastViError, setLastViError] = useState<ViErrorInfo | null>(null);
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [traceResult, setTraceResult] = useState<TraceResult | null>(null);
  const [reviewResult, setReviewResult] = useState<AstReviewResult | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const interruptViewRef = useRef<Uint8Array | null>(null);
  const stdinControlViewRef = useRef<Int32Array | null>(null);
  const stdinDataViewRef = useRef<Uint8Array | null>(null);
  const runIdRef = useRef<number>(0);
  const reviewIdRef = useRef<number>(0);
  const stopTimeoutRef = useRef<number | null>(null);
  const autoRetryCountRef = useRef<number>(0);
  const retryTimerRef = useRef<number | null>(null);

  const clearStopWatchdog = useCallback(() => {
    if (stopTimeoutRef.current !== null) {
      window.clearTimeout(stopTimeoutRef.current);
      stopTimeoutRef.current = null;
    }
  }, []);

  const clearRetryTimer = useCallback(() => {
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
  }, []);

  const appendOutputEntries = useCallback((newEntries: OutputEntry[]) => {
    if (newEntries.length === 0) return;
    setOutputs((prev) => {
      const next = [...prev];
      for (const entry of newEntries) {
        const last = next[next.length - 1];
        if (last && last.stream === entry.stream) {
          next[next.length - 1] = {
            stream: last.stream,
            text: last.text + entry.text,
          };
        } else {
          next.push(entry);
        }
      }
      return next;
    });
  }, []);

  const spawnWorker = useCallback(() => {
    clearStopWatchdog();
    clearRetryTimer();

    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }

    setStatus('loading');
    setStatusMessageVi('Đang khởi tạo môi trường Python 3.14 (Pyodide)...');
    setIsRunning(false);
    setIsGrading(false);
    setIsTracing(false);
    setWaitingForInput(false);

    const worker = new Worker(
      new URL('../workers/pyodide.worker.ts', import.meta.url),
      { type: 'module' },
    );
    workerRef.current = worker;

    let interruptBuffer: SharedArrayBuffer | undefined;
    let stdinControlBuffer: SharedArrayBuffer | undefined;
    let stdinDataBuffer: SharedArrayBuffer | undefined;

    if (isCrossOriginIsolated) {
      interruptBuffer = new SharedArrayBuffer(4);
      stdinControlBuffer = new SharedArrayBuffer(16);
      stdinDataBuffer = new SharedArrayBuffer(STDIN_DATA_BYTES);

      interruptViewRef.current = new Uint8Array(interruptBuffer);
      stdinControlViewRef.current = new Int32Array(stdinControlBuffer);
      stdinDataViewRef.current = new Uint8Array(stdinDataBuffer);
    } else {
      interruptViewRef.current = null;
      stdinControlViewRef.current = null;
      stdinDataViewRef.current = null;
    }

    worker.onmessage = (event: MessageEvent<WorkerToMainMessage>) => {
      const msg = event.data;

      if (msg.type === 'status') {
        if (msg.status === 'ready') {
          autoRetryCountRef.current = 0;
        }
        setStatus(msg.status);
        setStatusMessageVi(msg.messageVi);
        if (msg.pythonVersion) {
          setPythonVersion(msg.pythonVersion);
        }
        return;
      }

      if (msg.type === 'output') {
        if (msg.runId !== runIdRef.current) return;
        appendOutputEntries(msg.entries);
        return;
      }

      if (msg.type === 'stdin_request') {
        if (msg.runId !== runIdRef.current) return;
        setWaitingForInput(true);
        return;
      }

      if (msg.type === 'done') {
        if (msg.runId !== runIdRef.current) return;
        clearStopWatchdog();
        setIsRunning(false);
        setWaitingForInput(false);
        setLastDurationMs(msg.durationMs);
        setLastViError(msg.viError ?? null);
        if (interruptViewRef.current) {
          Atomics.store(interruptViewRef.current, 0, 0);
        }
        return;
      }

      if (msg.type === 'grade_result') {
        if (msg.runId !== runIdRef.current) return;
        clearStopWatchdog();
        setIsGrading(false);
        setLastDurationMs(msg.durationMs);
        setGradeResult(msg.result);
        setLastViError(msg.result.viError ?? null);
        return;
      }

      if (msg.type === 'trace_result') {
        if (msg.runId !== runIdRef.current) return;
        clearStopWatchdog();
        setIsTracing(false);
        setLastDurationMs(msg.durationMs);
        setTraceResult(msg.result);
        setLastViError(msg.result.error ?? null);
        return;
      }

      if (msg.type === 'review_result') {
        if (msg.runId !== reviewIdRef.current) return;
        setIsReviewing(false);
        setReviewResult(msg.result);
      }
    };

    const reportWorkerError = (detailMessage: string) => {
      clearStopWatchdog();
      setIsRunning(false);
      setIsGrading(false);
      setIsTracing(false);
      setWaitingForInput(false);

      // Auto-retry once if boot fails transiently right when Service Worker claims clients
      if (autoRetryCountRef.current < 1) {
        autoRetryCountRef.current += 1;
        setStatus('loading');
        setStatusMessageVi(
          'Đang thử kết nối lại Web Worker Python 3.14 (lần 2)...',
        );
        retryTimerRef.current = window.setTimeout(() => {
          if (workerRef.current === worker) {
            spawnWorker();
          }
        }, 800);
        return;
      }

      setStatus('error');
      setStatusMessageVi(detailMessage);
    };

    worker.onerror = (event: ErrorEvent) => {
      const msg = (event.message || '').trim();
      const loc =
        event.filename && event.lineno
          ? ` (${event.filename}:${event.lineno})`
          : '';
      if (msg) {
        reportWorkerError(`Lỗi Web Worker: ${msg}${loc}`);
        return;
      }

      // Empty ErrorEvent message typically means script fetch / MIME / COEP mismatch
      const detectedWorkerUrl =
        event.filename ||
        (typeof performance !== 'undefined' && typeof performance.getEntriesByType === 'function'
          ? performance
              .getEntriesByType('resource')
              .find((entry) => entry.name.includes('pyodide.worker'))?.name
          : undefined) ||
        null;

      if (detectedWorkerUrl && typeof fetch === 'function') {
        const probePath = (() => {
          try {
            return new URL(detectedWorkerUrl, window.location.href).pathname;
          } catch {
            return detectedWorkerUrl;
          }
        })();
        void fetch(detectedWorkerUrl, { cache: 'no-store' })
          .then((resp) => {
            if (workerRef.current !== worker) return;
            const ct = resp.headers.get('content-type') || 'unknown';
            if (!resp.ok) {
              reportWorkerError(
                `Không thể tải Web Worker Python (HTTP ${resp.status} tại ${probePath}). Hãy bấm "Thử khởi động lại Python" hoặc tải lại trang.`,
              );
              return;
            }
            if (!ct.includes('javascript') && !ct.includes('ecmascript')) {
              reportWorkerError(
                `Tệp Web Worker trả về sai định dạng (${ct}) do cache phiên bản cũ. Hãy tải lại trang (Ctrl+Shift+R).`,
              );
              return;
            }
            reportWorkerError(
              `Lỗi khởi chạy ES Module Worker (${probePath}). Hãy bấm "Thử khởi động lại Python".`,
            );
          })
          .catch((fetchErr) => {
            if (workerRef.current !== worker) return;
            const fetchMsg =
              fetchErr instanceof Error ? fetchErr.message : String(fetchErr);
            reportWorkerError(
              `Không thể nạp Web Worker Python (${fetchMsg || 'mất kết nối mạng hoặc bị trình duyệt chặn'}).`,
            );
          });
      } else {
        reportWorkerError(
          'Không thể khởi chạy ES Module Web Worker Python (trình duyệt chặn script hoặc lỗi COOP/COEP). Hãy bấm "Thử khởi động lại Python".',
        );
      }
    };

    worker.onmessageerror = () => {
      reportWorkerError(
        'Lỗi truyền thông điệp giữa trình duyệt và Web Worker Python (messageerror). Hãy bấm "Thử khởi động lại Python".',
      );
    };

    const initMessage: MainToWorkerMessage = {
      type: 'init',
      isCrossOriginIsolated,
      interruptBuffer,
      stdinControlBuffer,
      stdinDataBuffer,
    };
    worker.postMessage(initMessage);
  }, [
    appendOutputEntries,
    clearRetryTimer,
    clearStopWatchdog,
    isCrossOriginIsolated,
  ]);

  const restartWorker = useCallback(() => {
    autoRetryCountRef.current = 1;
    spawnWorker();
  }, [spawnWorker]);

  useEffect(() => {
    spawnWorker();
    return () => {
      clearStopWatchdog();
      clearRetryTimer();
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, [clearRetryTimer, clearStopWatchdog, spawnWorker]);

  const busy = isRunning || isGrading || isTracing;

  const runCode = useCallback(
    (code: string, preloadedStdinOrOptions?: string[] | RunCodeOptions) => {
      if (!workerRef.current || status !== 'ready' || busy) {
        return;
      }

      const opts: RunCodeOptions = Array.isArray(preloadedStdinOrOptions)
        ? { preloadedStdinLines: preloadedStdinOrOptions }
        : (preloadedStdinOrOptions ?? {});

      const nextRunId = runIdRef.current + 1;
      runIdRef.current = nextRunId;

      setOutputs([]);
      setLastDurationMs(null);
      setLastViError(null);
      setIsRunning(true);
      setWaitingForInput(false);

      if (interruptViewRef.current) {
        Atomics.store(interruptViewRef.current, 0, 0);
      }
      if (stdinControlViewRef.current) {
        Atomics.store(stdinControlViewRef.current, 0, STDIN_CTRL_IDLE);
      }

      const runMessage: MainToWorkerMessage = {
        type: 'run',
        runId: nextRunId,
        code,
        preloadedStdinLines: opts.preloadedStdinLines,
        files: opts.files,
        vfsMode: opts.vfsMode,
      };
      workerRef.current.postMessage(runMessage);
    },
    [busy, status],
  );

  const gradeCode = useCallback(
    (
      code: string,
      challenge: LessonSpec['codingChallenge'],
      files?: Record<string, string>,
    ) => {
      if (!workerRef.current || status !== 'ready' || busy) {
        return;
      }

      const nextRunId = runIdRef.current + 1;
      runIdRef.current = nextRunId;

      setIsGrading(true);
      setLastViError(null);
      setGradeResult(null);

      if (interruptViewRef.current) {
        Atomics.store(interruptViewRef.current, 0, 0);
      }

      const gradeMessage: MainToWorkerMessage = {
        type: 'grade',
        runId: nextRunId,
        code,
        files,
        challenge,
      };
      workerRef.current.postMessage(gradeMessage);
    },
    [busy, status],
  );

  const traceCode = useCallback(
    (
      code: string,
      stdinLines?: string[],
      maxSteps: number = DEFAULT_TRACE_MAX_STEPS,
    ) => {
      if (!workerRef.current || status !== 'ready' || busy) {
        return;
      }

      const nextRunId = runIdRef.current + 1;
      runIdRef.current = nextRunId;

      setIsTracing(true);
      setLastViError(null);
      setTraceResult(null);

      if (interruptViewRef.current) {
        Atomics.store(interruptViewRef.current, 0, 0);
      }

      const traceMessage: MainToWorkerMessage = {
        type: 'trace',
        runId: nextRunId,
        code,
        stdinLines,
        maxSteps,
      };
      workerRef.current.postMessage(traceMessage);
    },
    [busy, status],
  );

  const reviewCode = useCallback(
    (
      userCode: string,
      solutionCode: string,
      meta?: {
        gradePassed?: boolean;
        strictStdout?: boolean;
        passedCount?: number;
        totalCount?: number;
      },
    ) => {
      if (!workerRef.current || status !== 'ready') {
        return;
      }
      const nextReviewId = reviewIdRef.current + 1;
      reviewIdRef.current = nextReviewId;
      setIsReviewing(true);
      const reviewMessage: MainToWorkerMessage = {
        type: 'review',
        runId: nextReviewId,
        userCode,
        solutionCode,
        meta,
      };
      workerRef.current.postMessage(reviewMessage);
    },
    [status],
  );

  const submitStdin = useCallback(
    (line: string) => {
      const ctrl = stdinControlViewRef.current;
      const data = stdinDataViewRef.current;
      if (!ctrl || !data || !waitingForInput) {
        return;
      }

      const encoded = textEncoder.encode(line);
      const byteLength = Math.min(encoded.byteLength, data.byteLength);
      data.set(encoded.subarray(0, byteLength), 0);

      Atomics.store(ctrl, 1, byteLength);
      Atomics.store(ctrl, 0, STDIN_CTRL_READY);
      Atomics.notify(ctrl, 0, 1);

      setWaitingForInput(false);
      appendOutputEntries([{ stream: 'stdin', text: `${line}\n` }]);
    },
    [appendOutputEntries, waitingForInput],
  );

  const stopExecution = useCallback(() => {
    if (!busy) return;

    if (interruptViewRef.current) {
      Atomics.store(interruptViewRef.current, 0, SIGINT_SIGNAL);
    }

    if (stdinControlViewRef.current) {
      Atomics.store(stdinControlViewRef.current, 0, STDIN_CTRL_CANCELLED);
      Atomics.notify(stdinControlViewRef.current, 0, 1);
    }

    setWaitingForInput(false);

    clearStopWatchdog();
    stopTimeoutRef.current = window.setTimeout(() => {
      appendOutputEntries([
        {
          stream: 'system',
          text: '\n[Chương trình không phản hồi sau 1,5 giây — đã dừng cưỡng bức và khởi động lại môi trường Python sạch.]\n',
        },
      ]);
      spawnWorker();
    }, STOP_FORCE_TERMINATE_MS);
  }, [appendOutputEntries, busy, clearStopWatchdog, spawnWorker]);

  const clearOutput = useCallback(() => {
    setOutputs([]);
    setLastDurationMs(null);
    setLastViError(null);
  }, []);

  const clearResults = useCallback(() => {
    setGradeResult(null);
    setTraceResult(null);
    setReviewResult(null);
    setLastViError(null);
  }, []);

  return {
    status,
    statusMessageVi,
    pythonVersion,
    isRunning,
    isGrading,
    isTracing,
    isReviewing,
    waitingForInput,
    isCrossOriginIsolated,
    outputs,
    lastDurationMs,
    lastViError,
    gradeResult,
    traceResult,
    reviewResult,
    runCode,
    gradeCode,
    traceCode,
    reviewCode,
    submitStdin,
    stopExecution,
    restartWorker,
    clearOutput,
    clearResults,
  };
}
