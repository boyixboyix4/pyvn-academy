import type { PracticeExercise } from '../content/practice/practiceTypes';
import {
  createEmptyExerciseRecord,
  type PracticeExerciseRecord,
  type PracticeState,
  type ReviewEntry,
  type ReviewMilestone,
} from './practiceStore';

// =====================================================================
// Active Recall — Động cơ lập lịch ôn tập ngắt quãng (thuần hàm, dễ kiểm thử)
// 1 Ngân hàng — 2 Chế độ dùng: Kho Luyện Đề tự do + Nhắc ôn Active Recall.
// =====================================================================

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export interface ReviewMilestoneDef {
  key: Exclude<ReviewMilestone, 'manual'>;
  labelVi: string;
  offsetMs: number;
}

/** Chu kỳ nhắc ôn: 24h → 3d → 7d → 28d. */
export const REVIEW_MILESTONES: readonly ReviewMilestoneDef[] = [
  { key: '24h', labelVi: '24 giờ', offsetMs: DAY_MS },
  { key: '3d', labelVi: '3 ngày', offsetMs: 3 * DAY_MS },
  { key: '7d', labelVi: '7 ngày', offsetMs: 7 * DAY_MS },
  { key: '28d', labelVi: '28 ngày', offsetMs: 28 * DAY_MS },
];

/** Trần tối đa số bài nhắc ôn mỗi ngày (chống ngập lịch). Mỗi đợt thường gồm 2 bài. */
export const DAILY_REVIEW_EXERCISE_CAP = 3;

/** Bài có độ khó ≤ ngưỡng này được tính là bài "dễ" cho gợi ý Thoát nhanh. */
export const EASY_DIFFICULTY_MAX = 3;
/** Điểm 4-3-2-1 dưới ngưỡng này được xem là "cần tối ưu". */
export const OPTIMIZE_SCORE_THRESHOLD = 8;

export const MILESTONE_LABEL_VI: Record<ReviewMilestone, string> = {
  '24h': '24 giờ',
  '3d': '3 ngày',
  '7d': '7 ngày',
  '28d': '28 ngày',
  manual: 'Ôn thủ công',
};

// ---------- Tiện ích thời gian ----------

export function toDateKey(value: Date | number | string): string {
  const d = value instanceof Date ? value : new Date(value);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function addDaysToKey(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y ?? 1970, (m ?? 1) - 1, (d ?? 1) + days);
  return toDateKey(date);
}

function ms(iso: string | undefined): number {
  if (!iso) return 0;
  const value = Date.parse(iso);
  return Number.isFinite(value) ? value : 0;
}

// ---------- Hoàn thành học phần → kích hoạt Chặng ----------

export interface StageModuleMap {
  stageId: number;
  moduleIds: string[];
}

export interface CatalogModuleLike {
  id: string;
  lessons: Array<{ id: string }>;
}

export interface LessonProgressLike {
  codingPassed?: boolean;
  fastTracked?: boolean;
  updatedAt?: string;
}

export interface StageCompletion {
  stageId: number;
  completedModuleIds: string[];
  /** Mốc hoàn thành học phần đầu tiên của Chặng (null nếu chưa hoàn thành học phần nào). */
  anchorAt: string | null;
}

/**
 * Một học phần được xem là hoàn thành khi MỌI bài của nó đã Pass hoặc được Thoát nhanh.
 * Mốc neo của Chặng = thời điểm hoàn thành sớm nhất trong các học phần thuộc Chặng.
 */
export function computeStageCompletions(
  stages: StageModuleMap[],
  modules: CatalogModuleLike[],
  progressMap: Record<string, LessonProgressLike>,
): StageCompletion[] {
  const moduleDone = new Map<string, number>();
  for (const mod of modules) {
    if (mod.lessons.length === 0) continue;
    let latest = 0;
    let allDone = true;
    for (const lesson of mod.lessons) {
      const prog = progressMap[lesson.id];
      if (!prog || !(prog.codingPassed || prog.fastTracked)) {
        allDone = false;
        break;
      }
      latest = Math.max(latest, ms(prog.updatedAt));
    }
    if (allDone) moduleDone.set(mod.id, latest);
  }

  return stages.map((stage) => {
    const completed = stage.moduleIds.filter((id) => moduleDone.has(id));
    const times = completed.map((id) => moduleDone.get(id) ?? 0);
    const earliest = times.length > 0 ? Math.min(...times) : 0;
    return {
      stageId: stage.stageId,
      completedModuleIds: completed,
      anchorAt:
        completed.length > 0
          ? new Date(earliest > 0 ? earliest : Date.now()).toISOString()
          : null,
    };
  });
}

/** Tạo lịch 24h/3d/7d/28d cho từng Chặng đủ điều kiện (chỉ tạo 1 lần cho mỗi Chặng). */
export function syncReviewSchedules(
  state: PracticeState,
  completions: StageCompletion[],
): PracticeState {
  let changed = false;
  const stageAnchors = { ...state.stageAnchors };
  const newEntries: ReviewEntry[] = [];

  for (const completion of completions) {
    const key = String(completion.stageId);
    if (!completion.anchorAt || stageAnchors[key]) continue;
    changed = true;
    stageAnchors[key] = completion.anchorAt;
    const anchorMs = ms(completion.anchorAt);
    for (const milestone of REVIEW_MILESTONES) {
      newEntries.push({
        id: `s${completion.stageId}-${milestone.key}`,
        stageId: completion.stageId,
        milestone: milestone.key,
        anchorAt: completion.anchorAt,
        dueAt: new Date(anchorMs + milestone.offsetMs).toISOString(),
        status: 'scheduled',
        exerciseIds: [],
        passedIds: [],
        manual: false,
      });
    }
  }

  if (!changed) return state;
  const known = new Set(state.reviewQueue.map((e) => e.id));
  return {
    ...state,
    stageAnchors,
    reviewQueue: [
      ...state.reviewQueue,
      ...newEntries.filter((e) => !known.has(e.id)),
    ],
  };
}

// ---------- Chống ngập lịch (Daily Cap) ----------

export interface ScheduledEntryView {
  entry: ReviewEntry;
  /** Ngày hiệu lực (YYYY-MM-DD) sau khi áp trần mỗi ngày — có thể bị dời so với `dueAt`. */
  effectiveDate: string;
  isDueToday: boolean;
  postponed: boolean;
}

function entrySize(entry: ReviewEntry): number {
  return entry.exerciseIds.length > 0 ? entry.exerciseIds.length : 2;
}

/**
 * Xếp các đợt ôn chưa hoàn thành vào ngày hiệu lực:
 *  - Đợt quá hạn bắt đầu xếp từ hôm nay.
 *  - Mỗi ngày tối đa `cap` bài (tính cả đợt đã hoàn thành trong ngày đó); vượt trần thì dời sang ngày kế tiếp.
 *  - Đợt `manual` không chịu trần (người học chủ động tạo).
 */
export function computeEffectiveSchedule(
  state: PracticeState,
  now: Date = new Date(),
  cap: number = DAILY_REVIEW_EXERCISE_CAP,
): ScheduledEntryView[] {
  const todayKey = toDateKey(now);
  const load = new Map<string, number>();

  for (const entry of state.reviewQueue) {
    if (entry.status === 'completed' && !entry.manual && entry.completedAt) {
      const key = toDateKey(entry.completedAt);
      load.set(key, (load.get(key) ?? 0) + entry.passedIds.length);
    }
  }

  const pending = state.reviewQueue
    .filter((e) => e.status !== 'completed')
    .slice()
    .sort((a, b) => ms(a.dueAt) - ms(b.dueAt) || a.id.localeCompare(b.id));

  const views: ScheduledEntryView[] = [];
  for (const entry of pending) {
    if (entry.manual) {
      views.push({
        entry,
        effectiveDate: todayKey,
        isDueToday: true,
        postponed: false,
      });
      continue;
    }

    const dueKey = toDateKey(entry.dueAt);
    let day = dueKey < todayKey ? todayKey : dueKey;
    const size = entrySize(entry);
    // Đợt đã được người học bắt đầu (active) luôn giữ nguyên ngày hiện tại, không bị dời.
    if (entry.status !== 'active') {
      let guard = 0;
      while ((load.get(day) ?? 0) > 0 && (load.get(day) ?? 0) + size > cap && guard < 400) {
        day = addDaysToKey(day, 1);
        guard += 1;
      }
    }
    load.set(day, (load.get(day) ?? 0) + size);
    views.push({
      entry,
      effectiveDate: day,
      isDueToday: day <= todayKey,
      postponed: day > (dueKey < todayKey ? todayKey : dueKey),
    });
  }
  return views;
}

export function getDueEntries(
  state: PracticeState,
  now: Date = new Date(),
  cap: number = DAILY_REVIEW_EXERCISE_CAP,
): ScheduledEntryView[] {
  return computeEffectiveSchedule(state, now, cap).filter((v) => v.isDueToday);
}

export function countDueToday(
  state: PracticeState,
  now: Date = new Date(),
): number {
  return getDueEntries(state, now).length;
}

export function getStageMilestoneRow(
  state: PracticeState,
  stageId: number,
  now: Date = new Date(),
): Array<{
  milestone: ReviewMilestoneDef;
  entry: ReviewEntry | null;
  status: 'done' | 'due' | 'upcoming' | 'inactive';
  effectiveDate: string | null;
}> {
  const views = computeEffectiveSchedule(state, now);
  return REVIEW_MILESTONES.map((milestone) => {
    const entry =
      state.reviewQueue.find(
        (e) => e.stageId === stageId && !e.manual && e.milestone === milestone.key,
      ) ?? null;
    if (!entry) {
      return { milestone, entry: null, status: 'inactive', effectiveDate: null };
    }
    if (entry.status === 'completed') {
      return { milestone, entry, status: 'done', effectiveDate: null };
    }
    const view = views.find((v) => v.entry.id === entry.id);
    return {
      milestone,
      entry,
      status: view?.isDueToday ? 'due' : 'upcoming',
      effectiveDate: view?.effectiveDate ?? toDateKey(entry.dueAt),
    };
  });
}

// ---------- Phân loại bài & điểm yếu ----------

export type ExerciseStatusKind = 'todo' | 'passed' | 'optimize';

export function getExerciseRecord(
  state: PracticeState,
  exerciseId: string,
): PracticeExerciseRecord {
  return state.exercises[exerciseId] ?? createEmptyExerciseRecord();
}

export function getExerciseStatus(
  record: PracticeExerciseRecord,
): ExerciseStatusKind {
  if (!record.passed) return 'todo';
  if (record.bestScore !== null && record.bestScore < OPTIMIZE_SCORE_THRESHOLD) {
    return 'optimize';
  }
  return 'passed';
}

/** Điểm "yếu" càng cao thì càng cần được triệu hồi lại. */
export function computeWeakness(record: PracticeExerciseRecord): number {
  let weakness = record.failedSubmits * 2 + record.hintLevel;
  if (record.bestScore !== null && record.bestScore < OPTIMIZE_SCORE_THRESHOLD) {
    weakness += (OPTIMIZE_SCORE_THRESHOLD - record.bestScore) * 2;
  }
  return weakness;
}

// ---------- Bốc cặp bài cho mỗi đợt ôn ----------

export interface PickPairOptions {
  /** Học phần đã hoàn thành — ưu tiên bài chỉ gồm các học phần này (người học đã học đủ kiến thức). */
  allowedModuleIds?: string[];
  /** Bài đã được giao ở các đợt khác của cùng Chặng — tránh lặp nếu còn lựa chọn. */
  excludeIds?: string[];
  /** Thứ tự đợt (0,1,2,…) — dùng để luân phiên LeetCode / Tổng hợp. */
  rotationIndex?: number;
}

function sortByPriority(
  candidates: PracticeExercise[],
  state: PracticeState,
): PracticeExercise[] {
  const unsolved = candidates
    .filter((ex) => !getExerciseRecord(state, ex.id).passed)
    .sort(
      (a, b) =>
        a.difficulty - b.difficulty ||
        a.order - b.order ||
        a.id.localeCompare(b.id),
    );
  if (unsolved.length > 0) return unsolved;

  const solved = candidates.slice().sort((a, b) => {
    const wa = computeWeakness(getExerciseRecord(state, a.id));
    const wb = computeWeakness(getExerciseRecord(state, b.id));
    if (wb !== wa) return wb - wa;
    const ta = ms(getExerciseRecord(state, a.id).lastAttemptAt);
    const tb = ms(getExerciseRecord(state, b.id).lastAttemptAt);
    return ta - tb || a.order - b.order;
  });
  return solved;
}

function pickFromPool(
  pool: PracticeExercise[],
  state: PracticeState,
  options: PickPairOptions,
  taken: Set<string>,
): PracticeExercise | null {
  const allowed = options.allowedModuleIds;
  const moduleFiltered =
    allowed && allowed.length > 0
      ? pool.filter((ex) => ex.moduleIds.every((id) => allowed.includes(id)))
      : pool;
  const base = moduleFiltered.length > 0 ? moduleFiltered : pool;
  const excluded = new Set(options.excludeIds ?? []);

  const fresh = base.filter((ex) => !excluded.has(ex.id) && !taken.has(ex.id));
  const ordered = sortByPriority(fresh.length > 0 ? fresh : base.filter((ex) => !taken.has(ex.id)), state);
  return ordered[0] ?? null;
}

/**
 * Giao đúng 1 cặp: 1 bài `bugfix` (phản xạ nhanh) + 1 bài `leetcode` hoặc `synthesis` (viết từ đầu).
 * Ưu tiên bài chưa làm; nếu đã làm hết thì triệu hồi bài sai nhiều lần / điểm 4-3-2-1 < 8.0.
 */
export function pickReviewPair(
  bank: PracticeExercise[],
  state: PracticeState,
  options: PickPairOptions = {},
): string[] {
  const taken = new Set<string>();
  const bugfixPool = bank.filter((ex) => ex.category === 'bugfix');
  const leetPool = bank.filter((ex) => ex.category === 'leetcode');
  const synthPool = bank.filter((ex) => ex.category === 'synthesis');

  const bug = pickFromPool(bugfixPool, state, options, taken);
  if (bug) taken.add(bug.id);

  const preferLeet = (options.rotationIndex ?? 0) % 2 === 0;
  const firstPool = preferLeet ? leetPool : synthPool;
  const secondPool = preferLeet ? synthPool : leetPool;
  let other = pickFromPool(firstPool, state, options, taken);
  if (!other) other = pickFromPool(secondPool, state, options, taken);
  if (other) taken.add(other.id);

  const ids = [bug?.id, other?.id].filter((v): v is string => Boolean(v));
  if (ids.length >= 2) return ids;

  // Ngân hàng thiếu nhóm → bù bằng bài ưu tiên cao nhất còn lại để đủ cặp.
  const fillers = sortByPriority(
    bank.filter((ex) => !taken.has(ex.id)),
    state,
  );
  for (const ex of fillers) {
    if (ids.length >= 2) break;
    ids.push(ex.id);
  }
  return ids;
}

// ---------- Phiên Active Recall ----------

/** Bắt đầu 1 đợt đã đến hạn: giao cặp bài (nếu chưa giao) và chuyển sang trạng thái `active`. */
export function startReviewSession(
  state: PracticeState,
  entryId: string,
  bank: PracticeExercise[],
  options: { completedModuleIds?: string[]; now?: Date } = {},
): PracticeState {
  const entry = state.reviewQueue.find((e) => e.id === entryId);
  if (!entry || entry.status === 'completed') return state;
  if (entry.status === 'active' && entry.exerciseIds.length > 0) return state;

  const now = options.now ?? new Date();
  const sameStage = state.reviewQueue.filter(
    (e) => e.stageId === entry.stageId && e.id !== entry.id,
  );
  const exerciseIds =
    entry.exerciseIds.length > 0
      ? entry.exerciseIds
      : pickReviewPair(bank, state, {
          allowedModuleIds: options.completedModuleIds,
          excludeIds: sameStage.flatMap((e) => e.exerciseIds),
          rotationIndex: REVIEW_MILESTONES.findIndex((m) => m.key === entry.milestone),
        });

  return {
    ...state,
    reviewQueue: state.reviewQueue.map((e) =>
      e.id === entryId
        ? {
            ...e,
            status: 'active',
            exerciseIds,
            passedIds: e.passedIds.filter((id) => exerciseIds.includes(id)),
            startedAt: e.startedAt ?? now.toISOString(),
          }
        : e,
    ),
  };
}

/** Bấm "Tạo phiên Active Recall ngay": luyện trước bất cứ lúc nào, không cần chờ đủ 24 giờ. */
export function createManualSession(
  state: PracticeState,
  stageId: number,
  bank: PracticeExercise[],
  options: { completedModuleIds?: string[]; now?: Date } = {},
): { state: PracticeState; entryId: string | null } {
  const now = options.now ?? new Date();
  const existing = state.reviewQueue.find(
    (e) => e.manual && e.stageId === stageId && e.status === 'active',
  );
  if (existing) return { state, entryId: existing.id };

  const manualCount = state.reviewQueue.filter((e) => e.manual).length;
  const exerciseIds = pickReviewPair(bank, state, {
    allowedModuleIds: options.completedModuleIds,
    excludeIds: state.reviewQueue
      .filter((e) => e.stageId === stageId && e.status === 'active')
      .flatMap((e) => e.exerciseIds),
    rotationIndex: manualCount,
  });
  if (exerciseIds.length === 0) return { state, entryId: null };

  const entry: ReviewEntry = {
    id: `manual-s${stageId}-${now.getTime()}`,
    stageId,
    milestone: 'manual',
    anchorAt: now.toISOString(),
    dueAt: now.toISOString(),
    status: 'active',
    exerciseIds,
    passedIds: [],
    startedAt: now.toISOString(),
    manual: true,
  };
  return {
    state: { ...state, reviewQueue: [...state.reviewQueue, entry] },
    entryId: entry.id,
  };
}

export function getEntryNextExerciseId(
  entry: ReviewEntry,
  fromExerciseId?: string,
): string | null {
  const remaining = entry.exerciseIds.filter((id) => !entry.passedIds.includes(id));
  if (remaining.length === 0) return null;
  if (fromExerciseId) {
    const others = remaining.filter((id) => id !== fromExerciseId);
    if (others.length > 0) return others[0] ?? null;
  }
  return remaining[0] ?? null;
}

// ---------- Ghi nhận kết quả nộp bài ----------

export interface AttemptInput {
  exerciseId: string;
  stageId: number;
  difficulty: number;
  passed: boolean;
}

export function applyAttemptResult(
  state: PracticeState,
  input: AttemptInput,
  now: Date = new Date(),
): PracticeState {
  const prev = getExerciseRecord(state, input.exerciseId);
  const nowIso = now.toISOString();
  const attempts = prev.attempts + 1;
  const wasPassed = prev.passed;

  const record: PracticeExerciseRecord = {
    ...prev,
    attempts,
    failedSubmits: input.passed ? prev.failedSubmits : prev.failedSubmits + 1,
    passed: prev.passed || input.passed,
    lastAttemptAt: nowIso,
  };

  let firstTryNow = false;
  if (input.passed && !wasPassed) {
    firstTryNow =
      attempts === 1 && prev.failedSubmits === 0 && prev.hintLevel === 0;
    record.passedAt = nowIso;
    record.firstTryClean = firstTryNow;
  }

  let easyStreakByStage = state.easyStreakByStage;
  if (input.passed && !wasPassed && input.difficulty <= EASY_DIFFICULTY_MAX) {
    const key = String(input.stageId);
    easyStreakByStage = {
      ...easyStreakByStage,
      [key]: firstTryNow ? (easyStreakByStage[key] ?? 0) + 1 : 0,
    };
  }

  const reviewQueue = input.passed
    ? state.reviewQueue.map((entry) => {
        if (entry.status !== 'active' || !entry.exerciseIds.includes(input.exerciseId)) {
          return entry;
        }
        const passedIds = Array.from(new Set([...entry.passedIds, input.exerciseId]));
        const done = entry.exerciseIds.every((id) => passedIds.includes(id));
        return done
          ? { ...entry, passedIds, status: 'completed' as const, completedAt: nowIso }
          : { ...entry, passedIds };
      })
    : state.reviewQueue;

  return {
    ...state,
    exercises: { ...state.exercises, [input.exerciseId]: record },
    easyStreakByStage,
    reviewQueue,
  };
}

export function applyScoreResult(
  state: PracticeState,
  exerciseId: string,
  score: number,
): PracticeState {
  const prev = getExerciseRecord(state, exerciseId);
  const clamped = Math.max(0, Math.min(10, score));
  const best = prev.bestScore === null ? clamped : Math.max(prev.bestScore, clamped);
  if (prev.lastScore === clamped && prev.bestScore === best) return state;
  return {
    ...state,
    exercises: {
      ...state.exercises,
      [exerciseId]: { ...prev, bestScore: best, lastScore: clamped },
    },
  };
}

// ---------- Gợi ý Thoát nhanh cho Kho Luyện Đề ----------

export interface PracticeFastTrackOffer {
  stageId: number;
  streak: number;
  required: number;
  remainingEasy: number;
  minDifficultyTarget: number;
}

/** 3 bài dễ liên tiếp Pass ngay lần đầu (hoặc 2 nếu Chặng có ít bài dễ) → gợi ý nhảy sang bài khó hơn. */
export function evaluatePracticeFastTrack(
  state: PracticeState,
  stageId: number,
  bank: PracticeExercise[],
): PracticeFastTrackOffer | null {
  const key = String(stageId);
  if (state.fastTrackDismissedByStage[key] || state.fastTrackAcceptedByStage[key]) {
    return null;
  }
  const easy = bank.filter((ex) => ex.difficulty <= EASY_DIFFICULTY_MAX);
  const hard = bank.filter((ex) => ex.difficulty > EASY_DIFFICULTY_MAX);
  if (hard.length === 0) return null;

  const required = easy.length <= 4 ? 2 : 3;
  const streak = state.easyStreakByStage[key] ?? 0;
  if (streak < required) return null;

  const remainingEasy = easy.filter(
    (ex) => !getExerciseRecord(state, ex.id).passed,
  ).length;
  return {
    stageId,
    streak,
    required,
    remainingEasy,
    minDifficultyTarget: EASY_DIFFICULTY_MAX + 1,
  };
}

export function dismissPracticeFastTrack(
  state: PracticeState,
  stageId: number,
  accepted: boolean,
): PracticeState {
  const key = String(stageId);
  return accepted
    ? {
        ...state,
        fastTrackAcceptedByStage: { ...state.fastTrackAcceptedByStage, [key]: true },
      }
    : {
        ...state,
        fastTrackDismissedByStage: { ...state.fastTrackDismissedByStage, [key]: true },
      };
}
