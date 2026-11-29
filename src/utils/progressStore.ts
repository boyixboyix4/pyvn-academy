export interface LessonProgress {
  lessonId: string;
  predictPassed: boolean;
  parsonsPassed: boolean;
  codingPassed: boolean;
  unlockedHintLevel: number;
  savedFiles: Record<string, string>;
  completedGuidedSteps?: string[];
  challengeMode?: 'guided' | 'full';
  fastTracked?: boolean;
  firstTryCleanPass?: boolean;
  bestScore?: number;
  updatedAt: string;
}

const LOCAL_STORAGE_KEY = 'pyvn_academy_progress_v1';
const IDB_DB_NAME = 'pyvn_academy_db';
const IDB_STORE_NAME = 'lesson_progress';

export function createDefaultProgress(
  lessonId: string,
  starterFiles: Record<string, string>,
): LessonProgress {
  return {
    lessonId,
    predictPassed: false,
    parsonsPassed: false,
    codingPassed: false,
    unlockedHintLevel: 0,
    savedFiles: { ...starterFiles },
    updatedAt: new Date().toISOString(),
  };
}

function readAllLocalProgress(): Record<string, LessonProgress> {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, LessonProgress>;
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeAllLocalProgress(map: Record<string, LessonProgress>): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function mirrorToIndexedDb(progress: LessonProgress): void {
  if (typeof window === 'undefined' || typeof window.indexedDB === 'undefined') {
    return;
  }
  try {
    const request = window.indexedDB.open(IDB_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IDB_STORE_NAME)) {
        db.createObjectStore(IDB_STORE_NAME, { keyPath: 'lessonId' });
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      try {
        const tx = db.transaction(IDB_STORE_NAME, 'readwrite');
        tx.objectStore(IDB_STORE_NAME).put(progress);
      } catch {
        // Ignore IndexedDB transaction failure
      } finally {
        db.close();
      }
    };
  } catch {
    // Ignore IndexedDB initialization errors
  }
}

export const PROGRESS_UPDATED_EVENT = 'pyvn-progress-updated';

export function loadAllLessonProgress(): Record<string, LessonProgress> {
  return readAllLocalProgress();
}

export function loadLessonProgress(
  lessonId: string,
  starterFiles: Record<string, string>,
): LessonProgress {
  const all = readAllLocalProgress();
  const existing = all[lessonId];
  if (!existing) {
    return createDefaultProgress(lessonId, starterFiles);
  }
  return {
    ...createDefaultProgress(lessonId, starterFiles),
    ...existing,
    savedFiles:
      Object.keys(existing.savedFiles ?? {}).length > 0
        ? existing.savedFiles
        : { ...starterFiles },
  };
}

export function saveLessonProgress(progress: LessonProgress): void {
  const stamped: LessonProgress = {
    ...progress,
    updatedAt: new Date().toISOString(),
  };
  const all = readAllLocalProgress();
  all[progress.lessonId] = stamped;
  writeAllLocalProgress(all);
  mirrorToIndexedDb(stamped);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
  }
}

export function replaceAllLessonProgress(
  map: Record<string, LessonProgress>,
): void {
  writeAllLocalProgress(map);
  for (const progress of Object.values(map)) {
    mirrorToIndexedDb(progress);
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
  }
}
