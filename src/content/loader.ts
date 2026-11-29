import type { LessonSpec } from '../types/lesson';
import type { ModuleDefinition } from './index';
import {
  CURRICULUM_META_MODULES,
  LESSON_META_BY_ID,
} from './catalog';

type ModuleLoader = () => Promise<LessonSpec[]>;

const MODULE_LOADERS: Record<string, ModuleLoader> = {
  'm01-basics': async () =>
    (await import('./modules/m01-basics')).m01BasicsLessons,
  'm02-conditionals': async () =>
    (await import('./modules/m02-conditionals')).m02ConditionalsLessons,
  'm03-strings': async () =>
    (await import('./modules/m03-strings')).m03StringsLessons,
  'm04-loops': async () =>
    (await import('./modules/m04-loops')).m04LoopsLessons,
  'm05-data-structures': async () =>
    (await import('./modules/m05-data-structures')).m05DataStructuresLessons,
  'm06-functions-debugging': async () =>
    (await import('./modules/m06-functions-debugging'))
      .m06FunctionsDebuggingLessons,
  'm07-pythonic': async () =>
    (await import('./modules/m07-pythonic')).m07PythonicLessons,
  'm08-oop': async () => (await import('./modules/m08-oop')).m08OopLessons,
  'm09-files-exceptions': async () =>
    (await import('./modules/m09-files-exceptions')).m09FilesExceptionsLessons,
  'm10-async-api': async () =>
    (await import('./modules/m10-async-api')).m10AsyncApiLessons,
  'm11-gui-track': async () =>
    (await import('./modules/m11-gui-track')).m11GuiTrackLessons,
};

const moduleCache = new Map<string, LessonSpec[]>();
const lessonCache = new Map<string, LessonSpec>();
const inFlightModules = new Map<string, Promise<LessonSpec[]>>();

export function getCachedLesson(lessonId: string): LessonSpec | null {
  return lessonCache.get(lessonId) ?? null;
}

export async function loadModuleLessons(
  moduleId: string,
): Promise<LessonSpec[]> {
  const cached = moduleCache.get(moduleId);
  if (cached) return cached;

  const existingPromise = inFlightModules.get(moduleId);
  if (existingPromise) return existingPromise;

  const loader = MODULE_LOADERS[moduleId];
  if (!loader) {
    throw new Error(`Không tìm thấy học phần '${moduleId}'.`);
  }

  const promise = loader()
    .then((lessons) => {
      moduleCache.set(moduleId, lessons);
      for (const lesson of lessons) {
        lessonCache.set(lesson.id, lesson);
      }
      inFlightModules.delete(moduleId);
      return lessons;
    })
    .catch((err) => {
      inFlightModules.delete(moduleId);
      throw err;
    });

  inFlightModules.set(moduleId, promise);
  return promise;
}

export async function loadLessonById(
  lessonId: string,
): Promise<LessonSpec | null> {
  const cached = lessonCache.get(lessonId);
  if (cached) return cached;

  const meta = LESSON_META_BY_ID[lessonId];
  if (!meta) return null;

  const lessons = await loadModuleLessons(meta.moduleId);
  return lessons.find((l) => l.id === lessonId) ?? null;
}

export function preloadModuleByLessonId(lessonId: string): void {
  const meta = LESSON_META_BY_ID[lessonId];
  if (!meta || moduleCache.has(meta.moduleId)) return;
  void loadModuleLessons(meta.moduleId).catch(() => {
    // Ignore background preload errors
  });
}

export async function loadAllModulesForExport(): Promise<ModuleDefinition[]> {
  const loaded = await Promise.all(
    CURRICULUM_META_MODULES.map(async (modMeta) => {
      const lessons = await loadModuleLessons(modMeta.id);
      return {
        id: modMeta.id,
        titleVi: modMeta.titleVi,
        lessons,
      };
    }),
  );
  return loaded;
}
