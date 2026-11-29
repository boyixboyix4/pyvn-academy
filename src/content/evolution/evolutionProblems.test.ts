import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { EVOLUTION_CHAINS } from './evolutionProblems';

const PYTHON_DIR = path.resolve(__dirname, '../../python');

function detectPythonCommand(): { cmd: string; baseArgs: string[] } | null {
  const candidates: Array<{ cmd: string; baseArgs: string[] }> = [
    { cmd: 'python', baseArgs: [] },
    { cmd: 'python3', baseArgs: [] },
    { cmd: 'py', baseArgs: ['-3'] },
  ];
  for (const candidate of candidates) {
    try {
      execFileSync(candidate.cmd, [...candidate.baseArgs, '--version'], {
        stdio: 'pipe',
      });
      return candidate;
    } catch {
      // Try next binary
    }
  }
  return null;
}

const pyCmd = detectPythonCommand();

function runGraderBatch(
  items: Array<{
    id: string;
    userSource: string;
    challenge: (typeof EVOLUTION_CHAINS)[number]['levels'][number]['challenge'];
  }>,
) {
  if (!pyCmd) throw new Error('Python not installed');
  const script = `
import json, sys
sys.path.insert(0, ${JSON.stringify(PYTHON_DIR)})
import grader
items = json.loads(sys.stdin.read())
out = []
for item in items:
    res = grader.grade_submission(item["userSource"], item["challenge"])
    out.append({"id": item["id"], "outcome": res})
print(json.dumps(out, ensure_ascii=False))
`;
  const raw = execFileSync(pyCmd.cmd, [...pyCmd.baseArgs, '-c', script], {
    input: JSON.stringify(items),
    encoding: 'utf-8',
  });
  return JSON.parse(raw) as Array<{
    id: string;
    outcome: {
      passed: boolean;
      passedCount: number;
      totalCount: number;
      results: Array<{ id: string; passed: boolean; messageVi: string }>;
    };
  }>;
}

function runGrader(
  userSource: string,
  challenge: (typeof EVOLUTION_CHAINS)[number]['levels'][number]['challenge'],
) {
  return runGraderBatch([{ id: 'single', userSource, challenge }])[0]!.outcome;
}

describe('EVOLUTION_CHAINS — 3 chuỗi Bài toán Tiến hóa', () => {
  it('có đủ 3 chuỗi kinh điển với tài liệu phẳng 5 mục KaTeX sạch sẽ', () => {
    expect(EVOLUTION_CHAINS).toHaveLength(3);
    for (const chain of EVOLUTION_CHAINS) {
      expect(chain.levels).toHaveLength(3);
      for (const lvl of chain.levels) {
        if (lvl.levelNumber > 1) {
          expect(lvl.whyOldFailedVi?.length ?? 0).toBeGreaterThan(20);
        }
        expect(lvl.descriptionMd).not.toContain('STDIN');
        expect(lvl.descriptionMd).not.toContain('STDOUT MONG ĐỢI');
        expect(lvl.sample.explanationVi.length).toBeGreaterThan(5);
      }
    }
  });

  const maybeIt = pyCmd ? it : it.skip;

  maybeIt(
    'chấm thật bằng grader.py: cả 9 solutionCode across 3 chuỗi đều pass 100%',
    () => {
      const batchItems = EVOLUTION_CHAINS.flatMap((chain) =>
        chain.levels.map((lvl) => ({
          id: lvl.id,
          userSource: lvl.solutionCode,
          challenge: lvl.challenge,
        })),
      );
      const results = runGraderBatch(batchItems);
      expect(results).toHaveLength(9);
      for (const item of results) {
        expect(
          item.outcome.passed,
          `${item.id}: ${JSON.stringify(item.outcome.results)}`,
        ).toBe(true);
      }
    },
    20_000,
  );

  maybeIt(
    'từ chối lời giải O(N²) / O(N×Q) từ Cấp 1 khi mang lên nộp ở Cấp 2 với lý do rõ ràng',
    () => {
      const rangeSumLv1 = EVOLUTION_CHAINS[0]!.levels[0]!;
      const rangeSumLv2 = EVOLUTION_CHAINS[0]!.levels[1]!;
      const naiveRangeSumForQ = `n, q = map(int, input().split())
arr = list(map(int, input().split()))
for _ in range(q):
    l, r = map(int, input().split())
    s = 0
    for i in range(l, r + 1):
        s += arr[i]
    print(s)
`;
      expect(fs.existsSync(path.join(PYTHON_DIR, 'grader.py'))).toBe(true);
      const naiveOutcome = runGrader(naiveRangeSumForQ, rangeSumLv2.challenge);
      expect(naiveOutcome.passed).toBe(false);
      const perfFail = naiveOutcome.results.find((r) => !r.passed);
      expect(perfFail?.messageVi).toContain('Prefix Sum');

      // Ensure Cấp 1 starter passes Cấp 1
      expect(runGrader(rangeSumLv1.starterCode, rangeSumLv1.challenge).passed).toBe(
        true,
      );

      // Naive O(N^2) Two Sum fails Cấp 2 perf test cleanly
      const twoSumLv1 = EVOLUTION_CHAINS[1]!.levels[0]!;
      const twoSumLv2 = EVOLUTION_CHAINS[1]!.levels[1]!;
      const twoSumOutcome = runGrader(twoSumLv1.starterCode, twoSumLv2.challenge);
      expect(twoSumOutcome.passed).toBe(false);
      expect(twoSumOutcome.results.some((r) => r.messageVi.includes('dict'))).toBe(
        true,
      );
    },
  );
});
