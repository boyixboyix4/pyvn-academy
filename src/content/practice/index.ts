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

export interface PracticeStageLoader {
  stageId: number;
  filePath: string;
  load: () => Promise<LoadedStageBank>;
}

const stageModuleLoaders = import.meta.glob<Record<string, unknown>>(
  './stage*Bank.ts',
);

const STAGE_FILE_RE = /stage(\d+)Bank\.ts$/i;

function isValidStageMeta(value: unknown): value is PracticeStageMeta {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<PracticeStageMeta>;
  return (
    typeof candidate.stageId === 'number' &&
    Number.isFinite(candidate.stageId) &&
    typeof candidate.title === 'string' &&
    Array.isArray(candidate.moduleIds)
  );
}

/**
 * Tự động trích xuất `{ meta, bank }` từ module Chặng luyện đề theo 2 quy ước đặt tên:
 * - `STAGE_<N>_META` & `STAGE_<N>_BANK` (ví dụ `STAGE_1_META` / `STAGE_3_BANK`)
 * - Hoặc `STAGE_META` & `STAGE_BANK` (hoặc `default: { meta, bank }`).
 */
export function extractStageFromModule(
  mod: Record<string, unknown>,
  filePath: string,
): LoadedStageBank {
  const fileMatch = STAGE_FILE_RE.exec(filePath);
  const stageNum = fileMatch?.[1] ? Number(fileMatch[1]) : null;

  let meta: unknown =
    (stageNum !== null ? mod[`STAGE_${stageNum}_META`] : undefined) ??
    mod.STAGE_META;
  let bank: unknown =
    (stageNum !== null ? mod[`STAGE_${stageNum}_BANK`] : undefined) ??
    mod.STAGE_BANK;

  if (!isValidStageMeta(meta)) {
    const metaKey = Object.keys(mod).find((k) => /^STAGE_\d+_META$/.test(k));
    if (metaKey) meta = mod[metaKey];
  }
  if (!Array.isArray(bank)) {
    const bankKey = Object.keys(mod).find((k) => /^STAGE_\d+_BANK$/.test(k));
    if (bankKey) bank = mod[bankKey];
  }

  if (
    (!isValidStageMeta(meta) || !Array.isArray(bank)) &&
    mod.default &&
    typeof mod.default === 'object'
  ) {
    const def = mod.default as Record<string, unknown>;
    if (!isValidStageMeta(meta)) meta = def.meta;
    if (!Array.isArray(bank)) bank = def.bank;
  }

  if (!isValidStageMeta(meta) || !Array.isArray(bank)) {
    throw new Error(
      `Tệp ngân hàng "${filePath}" chưa export đúng cặp STAGE_N_META/STAGE_N_BANK hoặc STAGE_META/STAGE_BANK.`,
    );
  }

  return {
    meta,
    bank: bank as PracticeExercise[],
  };
}

export const PRACTICE_STAGE_LOADERS: PracticeStageLoader[] = Object.entries(
  stageModuleLoaders,
)
  .map(([filePath, rawLoader]) => {
    const match = STAGE_FILE_RE.exec(filePath);
    if (!match?.[1]) return null;
    const stageId = Number(match[1]);
    return {
      stageId,
      filePath,
      load: () =>
        rawLoader().then((mod) => extractStageFromModule(mod, filePath)),
    };
  })
  .filter((entry): entry is PracticeStageLoader => entry !== null)
  .sort((a, b) => a.stageId - b.stageId);

const stageCache = new Map<number, LoadedStageBank>();
const stagePromiseCache = new Map<number, Promise<LoadedStageBank>>();

export function getDiscoveredStageIds(): number[] {
  return PRACTICE_STAGE_LOADERS.map((entry) => entry.stageId);
}

export function getLoadedStageBank(stageId: number): LoadedStageBank | null {
  return stageCache.get(stageId) ?? null;
}

export function getAllLoadedStageBanks(): LoadedStageBank[] {
  return Array.from(stageCache.values()).sort(
    (a, b) => a.meta.stageId - b.meta.stageId,
  );
}

export function loadStageBank(stageId: number): Promise<LoadedStageBank> {
  const cached = stageCache.get(stageId);
  if (cached) return Promise.resolve(cached);

  const pending = stagePromiseCache.get(stageId);
  if (pending) return pending;

  const loader = PRACTICE_STAGE_LOADERS.find((s) => s.stageId === stageId);
  if (!loader) {
    return Promise.reject(
      new Error(`Không tìm thấy tệp stage${stageId}Bank.ts trong thư mục practice.`),
    );
  }

  const promise = loader
    .load()
    .then((loaded) => {
      stageCache.set(loaded.meta.stageId, loaded);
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
  const loaded = await Promise.all(
    PRACTICE_STAGE_LOADERS.map((entry) => loadStageBank(entry.stageId)),
  );
  return loaded.slice().sort((a, b) => a.meta.stageId - b.meta.stageId);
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
