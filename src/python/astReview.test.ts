import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { AstReviewResult } from '../workers/protocol';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PYTHON_DIR = __dirname;

function runAstReview(userCode: string, solutionCode: string): AstReviewResult {
  const candidates: Array<{ cmd: string; argsPrefix: string[] }> = [
    { cmd: 'py', argsPrefix: ['-3'] },
    { cmd: 'python3', argsPrefix: [] },
    { cmd: 'python', argsPrefix: [] },
  ];

  const script = [
    'import json, sys',
    'import ast_review',
    'payload = json.load(sys.stdin)',
    'res = ast_review.review_code_pythonic(payload["userCode"], payload["solutionCode"])',
    'print(json.dumps(res, ensure_ascii=False))',
  ].join('\n');

  for (const candidate of candidates) {
    const proc = spawnSync(
      candidate.cmd,
      [...candidate.argsPrefix, '-c', script],
      {
        input: JSON.stringify({ userCode, solutionCode }),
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
      return JSON.parse(proc.stdout) as AstReviewResult;
    }
    if (proc.error) {
      continue;
    }
    throw new Error(
      `Python ast_review failed (${proc.status}): ${proc.stderr || proc.stdout}`,
    );
  }

  throw new Error('Không tìm thấy Python 3 để kiểm thử ast_review.py.');
}

describe('ast_review.py — Phân tích SLOC, Max Nesting, Pythonic & PEP 8', () => {
  it('tính đúng SLOC (bỏ dòng trống & comment) và Max Nesting Depth (không cộng dồn elif)', () => {
    const userCode = `# Chú thích đầu file

x = 10
if x > 0:
    for i in range(x):
        if i % 2 == 0:
            print(i)
elif x == 0:
    print("zero")
else:
    print("neg")
`;
    const solCode = `x = 10
if x > 0:
    print(x)
`;
    const res = runAstReview(userCode, solCode);
    expect(res.ok).toBe(true);
    expect(res.userSloc).toBe(9);
    expect(res.solutionSloc).toBe(3);
    expect(res.userMaxNesting).toBe(3);
    expect(res.solutionMaxNesting).toBe(1);
  });

  it('phát hiện kỹ thuật Pythonic còn thiếu (ListComp, f-string, enumerate, dict.get)', () => {
    const userCode = `nums = [1, 2, 3]
kq = []
for i in range(len(nums)):
    kq.append(nums[i] * 2)
d = {"a": 1}
if "a" in d:
    val = d["a"]
else:
    val = 0
print("Ket qua: " + str(val))
`;
    const solCode = `nums = [1, 2, 3]
kq = [n * 2 for idx, n in enumerate(nums)]
d = {"a": 1}
val = d.get("a", 0)
print(f"Ket qua: {val}")
`;
    const res = runAstReview(userCode, solCode);
    expect(res.ok).toBe(true);
    expect(res.pythonicTips.length).toBeGreaterThanOrEqual(1);
    expect(res.pythonicTips.length).toBeLessThanOrEqual(3);
    const tipIds = res.pythonicTips.map((t) => t.id);
    expect(
      tipIds.some((id) =>
        ['tip-comprehension', 'tip-enumerate', 'tip-fstring', 'tip-dict_get'].includes(id),
      ),
    ).toBe(true);
  });

  it('cảnh báo PEP 8 nhẹ (== True, == None, biến thừa không dùng) và bắt SyntaxError gọn', () => {
    const userCode = `flag = True
unused_temp = 123
x = None
if flag == True and x == None:
    print("ok")
`;
    const res = runAstReview(userCode, 'print("ok")');
    expect(res.ok).toBe(true);
    const pep8Text = res.pep8Hints.map((h) => `${h.titleVi} ${h.detailVi}`).join(' ');
    expect(pep8Text).toContain('is None');
    expect(pep8Text).toContain('== True');
    expect(pep8Text).toContain('unused_temp');

    const syntaxErr = runAstReview('if True\n    print(1)', 'print(1)');
    expect(syntaxErr.ok).toBe(false);
    expect(syntaxErr.errorVi).toContain('cú pháp');
    expect(syntaxErr.rubricScore?.total).toBe(0);
  });

  it('chấm Bảng Điểm 4 Chiều (4 + 3 + 2 + 1 = 10) phân biệt code chuẩn 10/10 và gợi ý sửa cụ thể', () => {
    const cleanCode = `ten_mon = "Cơm tấm"
gia = 45000
print(f"{ten_mon}: {gia}")
`;
    const cleanSol = `ten_mon = "Phở"
gia = 50000
print(f"{ten_mon}: {gia}")
`;
    const cleanRes = runAstReview(cleanCode, cleanSol);
    expect(cleanRes.ok).toBe(true);
    expect(cleanRes.rubricScore).toBeDefined();
    expect(cleanRes.rubricScore?.total).toBe(10);
    expect(cleanRes.rubricScore?.dimensions).toHaveLength(4);
    expect(cleanRes.rubricScore?.actionableTipsVi).toEqual([]);

    const messyCode = `tenMon = "Cơm tấm"
if True:
    print("Ket qua: " + str(tenMon))
`;
    const messyRes = runAstReview(messyCode, cleanSol);
    expect(messyRes.rubricScore).toBeDefined();
    expect(messyRes.rubricScore!.total).toBeLessThan(10);
    expect(
      messyRes.rubricScore!.dimensions.find((d) => d.id === 'correctness')?.score,
    ).toBe(4);
    expect(
      messyRes.rubricScore!.dimensions.find((d) => d.id === 'ux')?.score,
    ).toBe(1);
    expect(messyRes.rubricScore!.actionableTipsVi.length).toBeGreaterThanOrEqual(1);
    expect(messyRes.rubricScore!.actionableTipsVi.length).toBeLessThanOrEqual(3);
  });
});
