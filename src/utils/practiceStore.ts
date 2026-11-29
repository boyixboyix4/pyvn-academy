import { z } from 'zod';

export const PRACTICE_STORAGE_KEY = 'pyvn_academy_practice_v1';
export const PRACTICE_UPDATED_EVENT = 'pyvn-practice-updated';

export const ReviewMilestoneSchema = z.enum(['24h', '3d', '7d', '28d', 'manual']);
export type ReviewMilestone = z.infer<typeof ReviewMilestoneSchema>;

export const PracticeExerciseRecordSchema = z.object({
  attempts: z.number().int().min(0).default(0),
  failedSubmits: z.number().int().min(0).default(0),
  hintLevel: z.number().int().min(0).max(3).default(0),
  passed: z.boolean().default(false),
  firstTryClean: z.boolean().default(false),
  bestScore: z.number().min(0).max(10).nullable().default(null),
  lastScore: z.number().min(0).max(10).nullable().default(null),
  lastAttemptAt: z.string().optional(),
  passedAt: z.string().optional(),
  savedCode: z.string().optional(),
});
export type PracticeExerciseRecord = z.infer<typeof PracticeExerciseRecordSchema>;

export const ReviewEntrySchema = z.object({
  id: z.string().min(1),
  stageId: z.number().int().min(1),
  milestone: ReviewMilestoneSchema,
  anchorAt: z.string(),
  dueAt: z.string(),
  status: z.enum(['scheduled', 'active', 'completed']).default('scheduled'),
  exerciseIds: z.array(z.string()).default([]),
  passedIds: z.array(z.string()).default([]),
  startedAt: z.string().optional(),
  completedAt: z.string().optional(),
  manual: z.boolean().default(false),
});
export type ReviewEntry = z.infer<typeof ReviewEntrySchema>;

/** Tiến độ luyện đề (không gồm hàng đợi ôn tập — hàng đợi nằm ở `reviewQueue` của tệp sao lưu). */
export const PracticeProgressSchema = z.object({
  exercises: z.record(z.string(), PracticeExerciseRecordSchema).default({}),
  stageAnchors: z.record(z.string(), z.string()).default({}),
  easyStreakByStage: z.record(z.string(), z.number().int().min(0)).default({}),
  fastTrackDismissedByStage: z.record(z.string(), z.boolean()).default({}),
  fastTrackAcceptedByStage: z.record(z.string(), z.boolean()).default({}),
});
export type PracticeProgress = z.infer<typeof PracticeProgressSchema>;

export const PracticeStateSchema = PracticeProgressSchema.extend({
  reviewQueue: z.array(ReviewEntrySchema).default([]),
});
export type PracticeState = z.infer<typeof PracticeStateSchema>;

export function createDefaultPracticeProgress(): PracticeProgress {
  return {
    exercises: {},
    stageAnchors: {},
    easyStreakByStage: {},
    fastTrackDismissedByStage: {},
    fastTrackAcceptedByStage: {},
  };
}

export function createDefaultPracticeState(): PracticeState {
  return { ...createDefaultPracticeProgress(), reviewQueue: [] };
}

export function createEmptyExerciseRecord(): PracticeExerciseRecord {
  return {
    attempts: 0,
    failedSubmits: 0,
    hintLevel: 0,
    passed: false,
    firstTryClean: false,
    bestScore: null,
    lastScore: null,
  };
}

export function loadPracticeState(): PracticeState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createDefaultPracticeState();
  }
  try {
    const raw = window.localStorage.getItem(PRACTICE_STORAGE_KEY);
    if (!raw) return createDefaultPracticeState();
    const parsed = PracticeStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : createDefaultPracticeState();
  } catch {
    return createDefaultPracticeState();
  }
}

export function savePracticeState(next: PracticeState): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Bỏ qua lỗi vượt dung lượng localStorage
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PRACTICE_UPDATED_EVENT));
  }
}

/** Đọc → biến đổi thuần → ghi lại. Chỉ ghi khi hàm biến đổi trả về trạng thái mới (khác tham chiếu). */
export function mutatePracticeState(
  mutator: (current: PracticeState) => PracticeState,
): PracticeState {
  const current = loadPracticeState();
  const next = mutator(current);
  if (next !== current) {
    savePracticeState(next);
  }
  return next;
}

export function saveExerciseCode(exerciseId: string, code: string): void {
  const current = loadPracticeState();
  const prev = current.exercises[exerciseId] ?? createEmptyExerciseRecord();
  if (prev.savedCode === code) return;
  // Lưu mã nguồn không phát sự kiện toàn cục để tránh re-render dây chuyền khi gõ phím.
  const next: PracticeState = {
    ...current,
    exercises: {
      ...current.exercises,
      [exerciseId]: { ...prev, savedCode: code },
    },
  };
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Bỏ qua lỗi dung lượng
    }
  }
}

export function setExerciseHintLevel(exerciseId: string, level: number): void {
  mutatePracticeState((current) => {
    const prev = current.exercises[exerciseId] ?? createEmptyExerciseRecord();
    const nextLevel = Math.max(prev.hintLevel, Math.min(3, Math.max(0, level)));
    if (nextLevel === prev.hintLevel) return current;
    return {
      ...current,
      exercises: {
        ...current.exercises,
        [exerciseId]: { ...prev, hintLevel: nextLevel },
      },
    };
  });
}

// ---------- Gộp thông minh khi khôi phục sao lưu ----------

function tsMs(iso: string | undefined): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function maxNullable(a: number | null, b: number | null): number | null {
  if (a === null) return b;
  if (b === null) return a;
  return Math.max(a, b);
}

export function mergeExerciseRecords(
  local: PracticeExerciseRecord,
  incoming: PracticeExerciseRecord,
): PracticeExerciseRecord {
  const incomingNewer = tsMs(incoming.lastAttemptAt) > tsMs(local.lastAttemptAt);
  const passed = local.passed || incoming.passed;
  const savedCode =
    local.passed !== incoming.passed
      ? (local.passed ? local.savedCode : incoming.savedCode) ??
        local.savedCode ??
        incoming.savedCode
      : incomingNewer
        ? (incoming.savedCode ?? local.savedCode)
        : (local.savedCode ?? incoming.savedCode);

  return {
    attempts: Math.max(local.attempts, incoming.attempts),
    failedSubmits: Math.max(local.failedSubmits, incoming.failedSubmits),
    hintLevel: Math.max(local.hintLevel, incoming.hintLevel) as 0 | 1 | 2 | 3,
    passed,
    firstTryClean: local.firstTryClean || incoming.firstTryClean,
    bestScore: maxNullable(local.bestScore, incoming.bestScore),
    lastScore: incomingNewer ? incoming.lastScore : local.lastScore,
    lastAttemptAt: incomingNewer ? incoming.lastAttemptAt : local.lastAttemptAt,
    passedAt: local.passedAt ?? incoming.passedAt,
    savedCode,
  };
}

const ENTRY_STATUS_RANK: Record<ReviewEntry['status'], number> = {
  scheduled: 0,
  active: 1,
  completed: 2,
};

export function mergeReviewQueues(
  local: ReviewEntry[],
  incoming: ReviewEntry[],
): ReviewEntry[] {
  const byId = new Map<string, ReviewEntry>();
  for (const entry of local) byId.set(entry.id, entry);
  for (const inc of incoming) {
    const loc = byId.get(inc.id);
    if (!loc) {
      byId.set(inc.id, inc);
      continue;
    }
    const winner =
      ENTRY_STATUS_RANK[inc.status] > ENTRY_STATUS_RANK[loc.status] ? inc : loc;
    const passedIds = Array.from(new Set([...loc.passedIds, ...inc.passedIds]));
    byId.set(inc.id, { ...winner, passedIds });
  }
  return Array.from(byId.values()).sort(
    (a, b) => tsMs(a.dueAt) - tsMs(b.dueAt) || a.id.localeCompare(b.id),
  );
}

export function mergePracticeProgress(
  local: PracticeProgress,
  incoming: PracticeProgress,
): PracticeProgress {
  const exercises: Record<string, PracticeExerciseRecord> = { ...local.exercises };
  for (const [id, inc] of Object.entries(incoming.exercises)) {
    const loc = exercises[id];
    exercises[id] = loc ? mergeExerciseRecords(loc, inc) : inc;
  }

  const stageAnchors: Record<string, string> = { ...incoming.stageAnchors };
  for (const [stage, iso] of Object.entries(local.stageAnchors)) {
    const other = stageAnchors[stage];
    stageAnchors[stage] = !other || tsMs(iso) <= tsMs(other) ? iso : other;
  }

  const easyStreakByStage: Record<string, number> = { ...incoming.easyStreakByStage };
  for (const [stage, n] of Object.entries(local.easyStreakByStage)) {
    easyStreakByStage[stage] = Math.max(n, easyStreakByStage[stage] ?? 0);
  }

  return {
    exercises,
    stageAnchors,
    easyStreakByStage,
    fastTrackDismissedByStage: {
      ...incoming.fastTrackDismissedByStage,
      ...local.fastTrackDismissedByStage,
    },
    fastTrackAcceptedByStage: {
      ...incoming.fastTrackAcceptedByStage,
      ...local.fastTrackAcceptedByStage,
    },
  };
}

export function splitPracticeState(state: PracticeState): {
  progress: PracticeProgress;
  reviewQueue: ReviewEntry[];
} {
  const { reviewQueue, ...progress } = state;
  return { progress, reviewQueue };
}

export function joinPracticeState(
  progress: PracticeProgress,
  reviewQueue: ReviewEntry[],
): PracticeState {
  return { ...progress, reviewQueue };
}
