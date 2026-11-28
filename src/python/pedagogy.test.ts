import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { m01L01IntroPrint } from '../content/modules/m01-basics/m01-l01-intro-print';
import type { GradeResult, TraceResult, ViErrorInfo } from '../workers/protocol';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PYTHON_DIR = __dirname;

function runPythonJson<T>(script: string, stdinPayload?: unknown): T {
  const candidates: Array<{ cmd: string; argsPrefix: string[] }> = [
    { cmd: 'py', argsPrefix: ['-3'] },
    { cmd: 'python3', argsPrefix: [] },
    { cmd: 'python', argsPrefix: [] },
  ];

  for (const candidate of candidates) {
    const proc = spawnSync(
      candidate.cmd,
      [...candidate.argsPrefix, '-c', script],
      {
        input: stdinPayload !== undefined ? JSON.stringify(stdinPayload) : undefined,
        encoding: 'utf-8',
        env: {
          ...process.env,
          PYTHONPATH: PYTHON_DIR,
          PYTHONIOENCODING: 'utf-8',
          PYTHONUTF8: '1',
        },
      },
    );
    if (proc.status === 0) {
      return JSON.parse(proc.stdout) as T;
    }
    if (proc.error) {
      continue;
    }
    throw new Error(
      `Python script failed (${proc.status}): ${proc.stderr || proc.stdout}`,
    );
  }

  throw new Error('Không tìm thấy trình thông dịch Python 3 để chạy unit test.');
}

describe('vi_errors.py — Dịch 11 lỗi Python phổ biến sang tiếng Việt 3 phần', () => {
  const errorSnippets: Array<{ name: string; code: string }> = [
    { name: 'SyntaxError', code: 'if True\n    print("hi")' },
    { name: 'IndentationError', code: 'if True:\nprint("hi")' },
    { name: 'NameError', code: 'print(bien_chua_khai_bao)' },
    { name: 'TypeError', code: 'x = "tuoi: " + 18' },
    { name: 'ValueError', code: 'n = int("abc")' },
    { name: 'IndexError', code: 'a = [1, 2]\nprint(a[5])' },
    { name: 'KeyError', code: 'd = {"a": 1}\nprint(d["b"])' },
    { name: 'ZeroDivisionError', code: 'x = 10 / 0' },
    { name: 'AttributeError', code: 'x = 5\nx.append(1)' },
    { name: 'FileNotFoundError', code: 'open("khong_ton_tai_xyz.txt", encoding="utf-8")' },
    { name: 'RecursionError', code: 'def f():\n    return f()\nf()' },
  ];

  it('dịch đầy đủ 11 ngoại lệ với đủ 3 trường locationVi, causeVi, suggestionVi', () => {
    const script = `
import json, sys
from vi_errors import translate_exception

items = json.loads(sys.stdin.read())
out = {}
for item in items:
    code = item["code"]
    try:
        exec(compile(code, "main.py", "exec"), {"__name__": "__main__"})
    except BaseException as exc:
        out[item["name"]] = translate_exception(exc, code)
print(json.dumps(out, ensure_ascii=False))
`;
    const results = runPythonJson<Record<string, ViErrorInfo>>(
      script,
      errorSnippets,
    );

    for (const item of errorSnippets) {
      const info = results[item.name];
      expect(info, `Thiếu kết quả cho ${item.name}`).toBeDefined();
      if (!info) continue;
      expect(info.errorType).toBe(item.name);
      expect(info.locationVi.length).toBeGreaterThan(3);
      expect(info.causeVi.length).toBeGreaterThan(10);
      expect(info.suggestionVi.length).toBeGreaterThan(10);
    }
  });
});

describe('grader.py — Chấm tự động 3 tầng', () => {
  const gradeScript = `
import json, sys
from grader import grade_submission

payload = json.loads(sys.stdin.read())
res = grade_submission(
    user_source=payload["userSource"],
    challenge_spec=payload["challenge"],
    extra_files=payload.get("extraFiles"),
)
print(json.dumps(res, ensure_ascii=False))
`;

  it('bài mẫu m01-l01-intro-print: solutionCode pass 5/5 và starterFiles fail', () => {
    const passRes = runPythonJson<GradeResult>(gradeScript, {
      userSource: m01L01IntroPrint.codingChallenge.solutionCode,
      challenge: m01L01IntroPrint.codingChallenge,
      extraFiles: m01L01IntroPrint.codingChallenge.starterFiles,
    });
    expect(passRes.passed).toBe(true);
    expect(passRes.passedCount).toBe(5);
    expect(passRes.totalCount).toBe(5);
    expect(passRes.astErrors).toHaveLength(0);

    const failRes = runPythonJson<GradeResult>(gradeScript, {
      userSource: m01L01IntroPrint.codingChallenge.starterFiles['main.py'],
      challenge: m01L01IntroPrint.codingChallenge,
      extraFiles: m01L01IntroPrint.codingChallenge.starterFiles,
    });
    expect(failRes.passed).toBe(false);
    expect(failRes.passedCount).toBe(0);
  });

  it('hỗ trợ mock input() tiếng Việt, cố định random.seed(42) và pythonAssertCode nhận user_source/stdout', () => {
    const challenge = {
      promptVi: 'Đọc tên và sinh số ngẫu nhiên',
      starterFiles: { 'main.py': '' },
      solutionCode:
        'import random\nten = input("Tên: ")\nso = random.randint(1, 100)\nprint(f"Chào {ten} - {so}")\n',
      progressiveHintsVi: ['1', '2', '3'],
      astRules: {
        mustUseNodes: ['Import', 'JoinedStr'],
        forbidHardcodedOutput: true,
      },
      testCases: [
        {
          id: 'tc-input-random',
          descriptionVi: 'Nhận input tiếng Việt và in số ngẫu nhiên ổn định',
          isHidden: false,
          stdinLines: ['Phát'],
          expectedStdoutContains: ['Chào Phát - 82'],
          pythonAssertCode:
            'assert "random" in user_source and "Chào Phát - 82" in stdout',
        },
      ],
    };

    const res = runPythonJson<GradeResult>(gradeScript, {
      userSource: challenge.solutionCode,
      challenge,
    });
    expect(res.passed).toBe(true);
    expect(res.passedCount).toBe(1);
  });
});

describe('tracer.py — Trực quan hóa sys.settrace (giới hạn 1.000 bước)', () => {
  const traceScript = `
import json, sys
from tracer import trace_execution

payload = json.loads(sys.stdin.read())
res = trace_execution(
    user_source=payload["userSource"],
    stdin_lines=payload.get("stdinLines"),
    max_steps=payload.get("maxSteps", 1000),
)
print(json.dumps(res, ensure_ascii=False))
`;

  it('ghi nhận đúng dòng lệnh, biến cục bộ, call stack và stdout tích lũy', () => {
    const code = `def cong(a, b):
    kq = a + b
    return kq

tong = cong(3, 4)
print("Tổng:", tong)
`;
    const res = runPythonJson<TraceResult>(traceScript, { userSource: code });
    expect(res.ok).toBe(true);
    expect(res.truncated).toBe(false);
    expect(res.steps.length).toBeGreaterThan(4);

    const insideFunc = res.steps.find(
      (s) => s.funcName === 'cong()' && s.locals.kq === '7',
    );
    expect(insideFunc).toBeDefined();
    expect(insideFunc?.callStack).toContain('cong()');

    expect(res.finalStdout).toContain('Tổng: 7');
  });

  it('cắt an toàn tại đúng 1.000 bước khi vòng lặp quá lớn', () => {
    const code = `total = 0
for i in range(5000):
    total += i
`;
    const res = runPythonJson<TraceResult>(traceScript, {
      userSource: code,
      maxSteps: 1000,
    });
    expect(res.ok).toBe(true);
    expect(res.truncated).toBe(true);
    expect(res.steps).toHaveLength(1000);
  });
});
