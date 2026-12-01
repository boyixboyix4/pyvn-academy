import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  extractStageFromModule,
  getDiscoveredStageIds,
  loadAllStageBanks,
} from '../content/practice';
import type { PracticeExercise } from '../content/practice/practiceTypes';
import {
  applyAttemptResult,
  applyScoreResult,
  computeEffectiveSchedule,
  computeStageCompletions,
  createManualSession,
  DAILY_REVIEW_EXERCISE_CAP,
  evaluatePracticeFastTrack,
  pickReviewPair,
  startReviewSession,
  syncReviewSchedules,
} from './activeRecallEngine';
import {
  applyBackupPayload,
  buildBackupPayload,
  parseAndValidateBackupJson,
  serializeBackupPayload,
} from './backupManager';
import { parsePracticeStatement, toGradingChallenge } from './practiceGrader';
import {
  createDefaultPracticeState,
  loadPracticeState,
  savePracticeState,
} from './practiceStore';

const PYTHON_DIR = path.resolve(__dirname, '../python');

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
      // Thử binary tiếp theo
    }
  }
  return null;
}

const pyCmd = detectPythonCommand();

function gradeBatchWithPython(
  items: Array<{
    id: string;
    userSource: string;
    challenge: ReturnType<typeof toGradingChallenge>;
  }>,
) {
  if (!pyCmd) {
    throw new Error('Cần Python trên máy để chạy kiểm định ngân hàng bài luyện đề.');
  }
  const script = `
import json, sys
sys.path.insert(0, ${JSON.stringify(PYTHON_DIR)})
import grader
items = json.loads(sys.stdin.read())
out = []
for item in items:
    res = grader.grade_submission(item["userSource"], item["challenge"])
    out.append({
        "id": item["id"],
        "passed": res["passed"],
        "passedCount": res["passedCount"],
        "totalCount": res["totalCount"],
        "astErrors": res["astErrors"],
        "failedMessages": [r["messageVi"] for r in res["results"] if not r["passed"]],
    })
print(json.dumps(out, ensure_ascii=False))
`;
  const raw = execFileSync(pyCmd.cmd, [...pyCmd.baseArgs, '-c', script], {
    input: JSON.stringify(items),
    encoding: 'utf-8',
    maxBuffer: 10 * 1024 * 1024,
  });
  return JSON.parse(raw) as Array<{
    id: string;
    passed: boolean;
    passedCount: number;
    totalCount: number;
    astErrors: string[];
    failedMessages: string[];
  }>;
}

describe('Kho Luyện Đề (Chặng 1 & Chặng 2) + Động cơ Active Recall', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('tự động quét stage*Bank.ts (hỗ trợ cả STAGE_N_* lẫn STAGE_*) và tải đủ 11 Chặng (180 bài)', async () => {
    expect(getDiscoveredStageIds()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);

    const fakeStage3Meta = {
      stageId: 3,
      title: 'Chặng 3: List & Dict',
      subtitle: 'Test',
      moduleIds: ['m05-data-structures'],
      difficultyRange: [3, 6] as [number, number],
    };
    expect(
      extractStageFromModule(
        { STAGE_3_META: fakeStage3Meta, STAGE_3_BANK: [] },
        './stage3Bank.ts',
      ).meta.stageId,
    ).toBe(3);
    expect(
      extractStageFromModule(
        { STAGE_META: { ...fakeStage3Meta, stageId: 4 }, STAGE_BANK: [] },
        './stage4Bank.ts',
      ).meta.stageId,
    ).toBe(4);

    const stages = await loadAllStageBanks();
    expect(stages).toHaveLength(11);
    expect(stages.map((s) => s.meta.stageId)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
    ]);

    const allExercises: PracticeExercise[] = stages.flatMap((s) => s.bank);
    expect(allExercises).toHaveLength(180);

    // Kiểm tra parse đề bài phẳng, không rào markdown sót & có ít nhất 1 sample
    for (const ex of allExercises) {
      const doc = parsePracticeStatement(ex.statementMarkdown);
      expect(doc.descriptionMd.length, ex.id).toBeGreaterThan(10);
      expect(doc.sample, `${ex.id} sample`).not.toBeNull();
      expect(ex.hints).toHaveLength(3);
      expect(ex.testCases.length).toBeGreaterThanOrEqual(2);
    }

    // Chấm thật toàn bộ 180 solutionCode và 180 starterCode
    const solResults = gradeBatchWithPython(
      allExercises.map((ex) => ({
        id: ex.id,
        userSource: ex.solutionCode,
        challenge: toGradingChallenge(ex),
      })),
    );
    for (const res of solResults) {
      expect(
        res.passed,
        `${res.id} solutionCode phải PASS nhưng lỗi: ast=${JSON.stringify(res.astErrors)} fails=${JSON.stringify(res.failedMessages)}`,
      ).toBe(true);
    }

    const isolatedStarterIds = new Set([
      'ar-c2-02',
      'ar-c6-02',
      'ar-c7-01',
      'ar-c8-02',
    ]);
    const normalStarters = allExercises.filter(
      (ex) => !ex.tags.includes('infinite-loop') && !isolatedStarterIds.has(ex.id),
    );
    const starterResults = gradeBatchWithPython(
      normalStarters.map((ex) => ({
        id: ex.id,
        userSource: ex.starterCode,
        challenge: toGradingChallenge(ex),
      })),
    );
    for (const res of starterResults) {
      expect(
        res.passed,
        `${res.id} starterCode phải FAIL nhưng lại PASS`,
      ).toBe(false);
    }

    // Các bài bugfix vòng lặp vô hạn / khóa tệp chạy riêng với timeout an toàn
    const loopBugStarters = allExercises.filter(
      (ex) => ex.tags.includes('infinite-loop') || isolatedStarterIds.has(ex.id),
    );
    for (const ex of loopBugStarters) {
      let passedLoop = false;
      try {
        const resRaw = execFileSync(
          pyCmd!.cmd,
          [
            ...pyCmd!.baseArgs,
            '-c',
            `import json,sys;sys.path.insert(0,${JSON.stringify(PYTHON_DIR)});import grader;d=json.loads(sys.stdin.read());print(json.dumps(grader.grade_submission(d[0],d[1])))`,
          ],
          {
            input: JSON.stringify([ex.starterCode, toGradingChallenge(ex)]),
            encoding: 'utf-8',
            timeout: 800,
          },
        );
        passedLoop = Boolean(JSON.parse(resRaw).passed);
      } catch {
        passedLoop = false;
      }
      expect(passedLoop, `${ex.id} starterCode phải kẹt/FAIL`).toBe(false);
    }
  }, 60_000);

  it('lập lịch 24h->3d->7d->28d, chống ngập trần ngày và bốc cặp Bugfix + LeetCode/Tổng hợp ưu tiên điểm yếu', async () => {
    const stages = await loadAllStageBanks();
    const s1Bank = stages[0]!.bank;

    const completions = computeStageCompletions(
      stages.map((s) => ({
        stageId: s.meta.stageId,
        moduleIds: s.meta.moduleIds,
      })),
      [
        { id: 'm01-basics', lessons: [{ id: 'm01-l01' }] },
        { id: 'm02-conditionals', lessons: [{ id: 'm02-l01' }] },
        { id: 'm03-strings', lessons: [{ id: 'm03-l01' }] },
        { id: 'm04-loops', lessons: [{ id: 'm04-l01' }] },
      ],
      {
        'm01-l01': { codingPassed: true, updatedAt: '2026-11-20T08:00:00.000Z' },
        'm03-l01': { codingPassed: true, updatedAt: '2026-11-20T09:00:00.000Z' },
      },
    );

    let state = syncReviewSchedules(createDefaultPracticeState(), completions);
    expect(state.reviewQueue).toHaveLength(8); // 2 chặng x 4 mốc
    expect(state.reviewQueue.filter((e) => e.stageId === 1).map((e) => e.milestone)).toEqual([
      '24h',
      '3d',
      '7d',
      '28d',
    ]);

    // Tại thời điểm 24h sau (cả s1-24h và s2-24h cùng đến hạn = 4 bài > DAILY_REVIEW_EXERCISE_CAP=3)
    const after24h = new Date('2026-11-21T10:00:00.000Z');
    const schedule = computeEffectiveSchedule(state, after24h, DAILY_REVIEW_EXERCISE_CAP);
    const s1View = schedule.find((v) => v.entry.id === 's1-24h')!;
    const s2View = schedule.find((v) => v.entry.id === 's2-24h')!;
    expect(s1View.isDueToday).toBe(true);
    expect(s2View.isDueToday).toBe(false);
    expect(s2View.postponed).toBe(true);

    // Bắt đầu phiên s1-24h: bốc đúng 1 bugfix + 1 leetcode/synthesis
    state = startReviewSession(state, 's1-24h', s1Bank, { now: after24h });
    const active = state.reviewQueue.find((e) => e.id === 's1-24h')!;
    expect(active.status).toBe('active');
    expect(active.exerciseIds).toHaveLength(2);
    const firstEx = s1Bank.find((e) => e.id === active.exerciseIds[0])!;
    const secondEx = s1Bank.find((e) => e.id === active.exerciseIds[1])!;
    expect(firstEx.category).toBe('bugfix');
    expect(['leetcode', 'synthesis']).toContain(secondEx.category);

    // Nếu đã làm hết Chặng 1 -> bốc ưu tiên bài sai nhiều / điểm < 8.0
    let allDoneState = createDefaultPracticeState();
    for (const ex of s1Bank) {
      allDoneState = applyAttemptResult(allDoneState, {
        exerciseId: ex.id,
        stageId: ex.stageId,
        difficulty: ex.difficulty,
        passed: true,
      });
      allDoneState = applyScoreResult(allDoneState, ex.id, 9.5);
    }
    const weakestBug = s1Bank.find((e) => e.id === 'ar-c1-03')!;
    allDoneState = {
      ...allDoneState,
      exercises: {
        ...allDoneState.exercises,
        [weakestBug.id]: {
          ...allDoneState.exercises[weakestBug.id]!,
          failedSubmits: 4,
          bestScore: 6.5,
        },
      },
    };
    const weakPair = pickReviewPair(s1Bank, allDoneState);
    expect(weakPair[0]).toBe('ar-c1-03');
  });

  it('tạo phiên thủ công, gợi ý Thoát nhanh và sao lưu/khôi phục reviewQueue + practiceProgress', async () => {
    const stages = await loadAllStageBanks();
    const s1Bank = stages[0]!.bank;

    let state = createDefaultPracticeState();
    const created = createManualSession(state, 1, s1Bank);
    expect(created.entryId).not.toBeNull();
    state = created.state;

    const session = state.reviewQueue.find((e) => e.id === created.entryId)!;
    expect(session.exerciseIds).toHaveLength(2);

    // Giải xong bài 1 và bài 2 -> phiên tự hoàn tất
    for (const id of session.exerciseIds) {
      const ex = s1Bank.find((e) => e.id === id)!;
      state = applyAttemptResult(state, {
        exerciseId: ex.id,
        stageId: ex.stageId,
        difficulty: ex.difficulty,
        passed: true,
      });
      state = applyScoreResult(state, ex.id, 9.0);
    }
    expect(state.reviewQueue.find((e) => e.id === session.id)?.status).toBe(
      'completed',
    );

    // Pass 3 bài dễ khác liên tiếp ngay lần đầu -> kích hoạt Fast-Track
    const easyRest = s1Bank
      .filter((e) => e.difficulty <= 3 && !session.exerciseIds.includes(e.id))
      .slice(0, 3);
    for (const ex of easyRest) {
      state = applyAttemptResult(state, {
        exerciseId: ex.id,
        stageId: ex.stageId,
        difficulty: ex.difficulty,
        passed: true,
      });
    }
    const ft = evaluatePracticeFastTrack(state, 1, s1Bank);
    expect(ft).not.toBeNull();
    expect(ft?.streak).toBeGreaterThanOrEqual(3);

    // Đồng bộ Backup JSON: xuất -> xóa local -> nhập lại
    savePracticeState(state);
    const backup = await buildBackupPayload();
    expect(backup.reviewQueue.length).toBeGreaterThanOrEqual(1);
    expect(Object.keys(backup.practiceProgress.exercises).length).toBeGreaterThanOrEqual(4);

    window.localStorage.clear();
    const validated = parseAndValidateBackupJson(serializeBackupPayload(backup));
    expect(validated.ok).toBe(true);
    if (validated.ok) {
      await applyBackupPayload(validated.payload, 'merge');
    }
    const restored = loadPracticeState();
    expect(restored.reviewQueue.find((e) => e.id === session.id)?.status).toBe(
      'completed',
    );
    expect(restored.exercises[session.exerciseIds[0]!]?.bestScore).toBe(9.0);
  });
});
