import { z } from 'zod';

export const EvolutionLevelRecordSchema = z.object({
  passed: z.boolean(),
  bestRuntimeMs: z.number().nullable(),
  passedAt: z.string().optional(),
});

export type EvolutionLevelRecord = z.infer<typeof EvolutionLevelRecordSchema>;

export const EvolutionProgressStateSchema = z.object({
  passedLevels: z.record(z.string(), EvolutionLevelRecordSchema).default({}),
  savedCodeByChain: z.record(z.string(), z.string()).default({}),
  activeLevelByChain: z.record(z.string(), z.number().int().min(0)).default({}),
});

export type EvolutionProgressState = z.infer<typeof EvolutionProgressStateSchema>;

export const EVOLUTION_STORAGE_KEY = 'pyvn_academy_evolution_v1';
export const EVOLUTION_UPDATED_EVENT = 'pyvn-evolution-updated';

export function createDefaultEvolutionProgress(): EvolutionProgressState {
  return {
    passedLevels: {},
    savedCodeByChain: {},
    activeLevelByChain: {},
  };
}

export function loadEvolutionProgress(): EvolutionProgressState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createDefaultEvolutionProgress();
  }
  try {
    const raw = window.localStorage.getItem(EVOLUTION_STORAGE_KEY);
    if (!raw) return createDefaultEvolutionProgress();
    const parsed = EvolutionProgressStateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : createDefaultEvolutionProgress();
  } catch {
    return createDefaultEvolutionProgress();
  }
}

export function saveEvolutionProgress(next: EvolutionProgressState): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(EVOLUTION_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(EVOLUTION_UPDATED_EVENT));
  }
}

export function markEvolutionLevelPassed(
  levelId: string,
  runtimeMs: number | null,
): EvolutionProgressState {
  const cur = loadEvolutionProgress();
  const prev = cur.passedLevels[levelId];
  const prevBest = prev?.bestRuntimeMs ?? null;
  const nextBest =
    runtimeMs !== null
      ? prevBest !== null
        ? Math.min(prevBest, runtimeMs)
        : runtimeMs
      : prevBest;

  const next: EvolutionProgressState = {
    ...cur,
    passedLevels: {
      ...cur.passedLevels,
      [levelId]: {
        passed: true,
        bestRuntimeMs: nextBest,
        passedAt: new Date().toISOString(),
      },
    },
  };
  saveEvolutionProgress(next);
  return next;
}

export function saveEvolutionChainCode(
  chainId: string,
  code: string,
): EvolutionProgressState {
  const cur = loadEvolutionProgress();
  const next: EvolutionProgressState = {
    ...cur,
    savedCodeByChain: {
      ...cur.savedCodeByChain,
      [chainId]: code,
    },
  };
  saveEvolutionProgress(next);
  return next;
}

export function saveEvolutionActiveLevel(
  chainId: string,
  levelIdx: number,
): EvolutionProgressState {
  const cur = loadEvolutionProgress();
  const next: EvolutionProgressState = {
    ...cur,
    activeLevelByChain: {
      ...cur.activeLevelByChain,
      [chainId]: Math.max(0, levelIdx),
    },
  };
  saveEvolutionProgress(next);
  return next;
}

export function mergeEvolutionProgressStates(
  local: EvolutionProgressState,
  incoming: EvolutionProgressState,
): EvolutionProgressState {
  const mergedPassed: Record<string, EvolutionLevelRecord> = {
    ...local.passedLevels,
  };
  for (const [lvlId, incRec] of Object.entries(incoming.passedLevels)) {
    const locRec = mergedPassed[lvlId];
    if (!locRec) {
      mergedPassed[lvlId] = incRec;
      continue;
    }
    const best =
      locRec.bestRuntimeMs !== null && incRec.bestRuntimeMs !== null
        ? Math.min(locRec.bestRuntimeMs, incRec.bestRuntimeMs)
        : locRec.bestRuntimeMs ?? incRec.bestRuntimeMs;
    mergedPassed[lvlId] = {
      passed: locRec.passed || incRec.passed,
      bestRuntimeMs: best,
      passedAt: incRec.passedAt ?? locRec.passedAt,
    };
  }

  return {
    passedLevels: mergedPassed,
    savedCodeByChain: {
      ...local.savedCodeByChain,
      ...incoming.savedCodeByChain,
    },
    activeLevelByChain: {
      ...local.activeLevelByChain,
      ...incoming.activeLevelByChain,
    },
  };
}
