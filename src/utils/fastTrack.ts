import {
  CURRICULUM_META_MODULES,
  type LessonMeta,
  type ModuleMeta,
} from '../content/catalog';
import {
  loadAllLessonProgress,
  replaceAllLessonProgress,
  type LessonProgress,
} from './progressStore';

export interface FastTrackOffer {
  eligible: boolean;
  moduleId: string;
  moduleTitleVi: string;
  streak: number;
  threshold: number;
  skippedLessons: LessonMeta[];
  targetLesson: LessonMeta | null;
}

export function getModuleCoreLessons(mod: ModuleMeta): LessonMeta[] {
  return mod.lessons.filter((l) => l.type === 'lesson');
}

export function getFastTrackThreshold(mod: ModuleMeta): number {
  const coreCount = getModuleCoreLessons(mod).length;
  return coreCount <= 4 ? 2 : 3;
}

/**
 * Evaluate whether finishing `lessonId` cleanly on the 1st attempt unlocks a
 * Fast-Track jump past remaining unpassed basic lessons to the next Project
 * (or final capstone lesson) in the same module.
 */
export function evaluateFastTrackEligibility(
  lessonId: string,
  progressMap: Record<string, LessonProgress>,
): FastTrackOffer {
  const empty: FastTrackOffer = {
    eligible: false,
    moduleId: '',
    moduleTitleVi: '',
    streak: 0,
    threshold: 3,
    skippedLessons: [],
    targetLesson: null,
  };

  const mod = CURRICULUM_META_MODULES.find((m) =>
    m.lessons.some((l) => l.id === lessonId),
  );
  if (!mod) return empty;

  const coreLessons = getModuleCoreLessons(mod);
  const currentIdx = coreLessons.findIndex((l) => l.id === lessonId);
  if (currentIdx === -1) return empty; // Already on a project, no fast-track needed

  const threshold = getFastTrackThreshold(mod);
  if (!progressMap[lessonId]?.firstTryCleanPass) {
    return { ...empty, moduleId: mod.id, moduleTitleVi: mod.titleVi, threshold };
  }

  // Count consecutive first-try clean passes ending at `lessonId`
  let streak = 0;
  for (let i = currentIdx; i >= 0; i -= 1) {
    const l = coreLessons[i];
    const p = l ? progressMap[l.id] : undefined;
    if (p?.codingPassed && p.firstTryCleanPass) {
      streak += 1;
    } else {
      break;
    }
  }

  if (streak < threshold) {
    return {
      ...empty,
      moduleId: mod.id,
      moduleTitleVi: mod.titleVi,
      streak,
      threshold,
    };
  }

  // Remaining unpassed & non-fast-tracked core lessons after current index
  const remainingCoreAfter = coreLessons.slice(currentIdx + 1).filter((l) => {
    const p = progressMap[l.id];
    return !p?.codingPassed && !p?.fastTracked;
  });

  const projectTarget =
    mod.lessons.find(
      (l) => l.type === 'project' && !progressMap[l.id]?.codingPassed,
    ) ?? null;

  // Determine which core lessons would actually be skipped to reach target
  const targetLesson =
    projectTarget ??
    (remainingCoreAfter.length >= 2
      ? remainingCoreAfter[remainingCoreAfter.length - 1] ?? null
      : null);

  if (!targetLesson) {
    return {
      ...empty,
      moduleId: mod.id,
      moduleTitleVi: mod.titleVi,
      streak,
      threshold,
    };
  }

  const skippedLessons =
    targetLesson.type === 'project'
      ? remainingCoreAfter
      : remainingCoreAfter.filter((l) => l.id !== targetLesson.id);

  if (skippedLessons.length === 0) {
    return {
      ...empty,
      moduleId: mod.id,
      moduleTitleVi: mod.titleVi,
      streak,
      threshold,
    };
  }

  return {
    eligible: true,
    moduleId: mod.id,
    moduleTitleVi: mod.titleVi,
    streak,
    threshold,
    skippedLessons,
    targetLesson,
  };
}

/**
 * Persist `fastTracked: true` for skipped basic lessons (preserving `codingPassed: false`
 * so learners & dashboards always distinguish fast-tracked vs completed lessons).
 */
export function applyFastTrackForLessons(skippedLessonIds: string[]): void {
  if (skippedLessonIds.length === 0) return;
  const all = loadAllLessonProgress();
  const now = new Date().toISOString();

  for (const id of skippedLessonIds) {
    const existing = all[id];
    if (existing?.codingPassed) continue;
    all[id] = {
      lessonId: id,
      predictPassed: existing?.predictPassed ?? false,
      parsonsPassed: existing?.parsonsPassed ?? false,
      codingPassed: false,
      unlockedHintLevel: existing?.unlockedHintLevel ?? 0,
      savedFiles: existing?.savedFiles ?? {},
      completedGuidedSteps: existing?.completedGuidedSteps,
      challengeMode: existing?.challengeMode,
      firstTryCleanPass: existing?.firstTryCleanPass,
      bestScore: existing?.bestScore,
      fastTracked: true,
      updatedAt: now,
    };
  }

  replaceAllLessonProgress(all);
}
