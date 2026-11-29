import type { PracticeExercise, PracticeStageMeta } from './practiceTypes';

export type {
  PracticeAstRules,
  PracticeCategory,
  PracticeExercise,
  PracticeStageMeta,
  PracticeTestCase,
} from './practiceTypes';

export interface LoadedStageBank {
  meta: PracticeStageMeta;
  bank: PracticeExercise[];
}

export interface PracticeStageRegistration {
  stageId: number;
  /** Học phần (moduleId) thuộc Chặng — dùng để kích hoạt lịch Active Recall mà KHÔNG cần nạp ngân hàng bài. */
  moduleIds: string[];
  /** Số bài dự kiến (hiển thị trước khi ngân hàng được nạp). */
  exerciseCount: number;
  /** Dynamic import → mỗi Chặng là 1 chunk riêng (Code-Splitting + precache Offline). */
  load: () => Promise<LoadedStageBank>;
}

/**
 * ĐĂNG KÝ CÁC CHẶNG LUYỆN ĐỀ.
 * Khi thả thêm `stage3Bank.ts` … `stage6Bank.ts` vào thư mục này, chỉ cần thêm 1 khối `{ ... }` vào mảng dưới đây:
 *   {
 *     stageId: 3,
 *     moduleIds: ['m05-data-structures', 'm06-functions-debugging'],
 *     exerciseCount: 18,
 *     load: () => import('./stage3Bank').then((m) => ({ meta: m.STAGE_3_META, bank: m.STAGE_3_BANK })),
 *   },
 */
export const PRACTICE_STAGES: PracticeStageRegistration[] = [
  {
    stageId: 1,
    moduleIds: ['m01-basics', 'm02-conditionals'],
    exerciseCount: 18,
    load: () =>
      import('./stage1Bank').then((m) => ({
        meta: m.STAGE_1_META,
        bank: m.STAGE_1_BANK,
      })),
  },
  {
    stageId: 2,
    moduleIds: ['m03-strings', 'm04-loops'],
    exerciseCount: 16,
    load: () =>
      import('./stage2Bank').then((m) => ({
        meta: m.STAGE_2_META,
        bank: m.STAGE_2_BANK,
      })),
  },
];

const stageCache = new Map<number, LoadedStageBank>();
const stagePromiseCache = new Map<number, Promise<LoadedStageBank>>();

export function getStageRegistration(
  stageId: number,
): PracticeStageRegistration | undefined {
  return PRACTICE_STAGES.find((s) => s.stageId === stageId);
}

export function getStageIdForModule(moduleId: string): number | null {
  const found = PRACTICE_STAGES.find((s) => s.moduleIds.includes(moduleId));
  return found ? found.stageId : null;
}

export function getLoadedStageBank(stageId: number): LoadedStageBank | null {
  return stageCache.get(stageId) ?? null;
}

export function loadStageBank(stageId: number): Promise<LoadedStageBank> {
  const cached = stageCache.get(stageId);
  if (cached) return Promise.resolve(cached);

  const pending = stagePromiseCache.get(stageId);
  if (pending) return pending;

  const registration = getStageRegistration(stageId);
  if (!registration) {
    return Promise.reject(new Error(`Chưa đăng ký Chặng luyện đề số ${stageId}.`));
  }

  const promise = registration
    .load()
    .then((loaded) => {
      stageCache.set(stageId, loaded);
      stagePromiseCache.delete(stageId);
      return loaded;
    })
    .catch((err: unknown) => {
      stagePromiseCache.delete(stageId);
      throw err;
    });
  stagePromiseCache.set(stageId, promise);
  return promise;
}

export async function loadAllStageBanks(): Promise<LoadedStageBank[]> {
  return Promise.all(PRACTICE_STAGES.map((s) => loadStageBank(s.stageId)));
}

export function findExerciseInLoaded(
  exerciseId: string,
): { exercise: PracticeExercise; meta: PracticeStageMeta } | null {
  for (const loaded of stageCache.values()) {
    const exercise = loaded.bank.find((ex) => ex.id === exerciseId);
    if (exercise) return { exercise, meta: loaded.meta };
  }
  return null;
}
