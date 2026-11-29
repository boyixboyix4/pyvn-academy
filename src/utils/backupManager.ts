import { z } from 'zod';
import {
  createDefaultEvolutionProgress,
  EvolutionProgressStateSchema,
  loadEvolutionProgress,
  mergeEvolutionProgressStates,
  saveEvolutionProgress,
} from './evolutionStore';
import {
  createDefaultPracticeProgress,
  joinPracticeState,
  loadPracticeState,
  mergePracticeProgress,
  mergeReviewQueues,
  PracticeProgressSchema,
  ReviewEntrySchema,
  savePracticeState,
  splitPracticeState,
  type ReviewEntry,
} from './practiceStore';
import {
  loadAllLessonProgress,
  replaceAllLessonProgress,
  type LessonProgress,
} from './progressStore';
import {
  LessonNoteEntrySchema,
  LessonRefactorHistorySchema,
  LessonTimeStatsSchema,
  loadAllLessonNotes,
  loadAllRefactorHistories,
  loadAllTimeStats,
  normalizeLessonNoteEntry,
  replaceAllLessonNotes,
  replaceAllRefactorHistories,
  replaceAllTimeStats,
  type LessonNoteEntry,
  type LessonRefactorHistory,
  type LessonTimeStats,
} from './studyDataStore';

export const APP_VERSION = '0.1.0';
export const THEME_STORAGE_KEY = 'pyvn-academy-theme';
export const WORKSPACE_PREFS_STORAGE_KEY = 'pyvn-academy-workspace-prefs';
export const SCRATCHPAD_STORAGE_KEY = 'pyvn-academy-scratchpad-code';
export const BACKUP_SETTINGS_STORAGE_KEY = 'pyvn-academy-backup-settings';
export const GITHUB_PAT_LOCAL_ONLY_KEY = 'pyvn_academy_github_pat_local_only';

const HANDLE_DB_NAME = 'pyvn_academy_backup_handles_db';
const HANDLE_STORE_NAME = 'handles';
const LINKED_FILE_KEY = 'linked_file';
const IDBFS_DB_NAME = '/persistent';
const IDBFS_STORE_NAME = 'FILE_DATA';
const GIST_FILE_NAME = 'pyvn-academy-backup.json';

export const LessonProgressSchema = z.object({
  lessonId: z.string().min(1),
  predictPassed: z.boolean(),
  parsonsPassed: z.boolean(),
  codingPassed: z.boolean(),
  unlockedHintLevel: z.number().int().min(0).max(3),
  savedFiles: z.record(z.string(), z.string()),
  completedGuidedSteps: z.array(z.string()).optional(),
  challengeMode: z.enum(['guided', 'full']).optional(),
  fastTracked: z.boolean().optional(),
  firstTryCleanPass: z.boolean().optional(),
  bestScore: z.number().min(0).max(10).optional(),
  updatedAt: z.string(),
});

export const IdbfsBackupEntrySchema = z.object({
  encoding: z.enum(['utf8', 'base64']),
  content: z.string(),
  timestamp: z.string().optional(),
});

export type IdbfsBackupEntry = z.infer<typeof IdbfsBackupEntrySchema>;

export const BackupPublicSettingsSchema = z.object({
  milestoneAutoDownloadEnabled: z.boolean().default(false),
  milestoneInterval: z.union([z.literal(3), z.literal(5), z.literal(10)]).default(5),
  gistAutoSyncEnabled: z.boolean().default(false),
  gistId: z.string().default(''),
});

export type BackupPublicSettings = z.infer<typeof BackupPublicSettingsSchema>;

export const DEFAULT_BACKUP_PUBLIC_SETTINGS: BackupPublicSettings = {
  milestoneAutoDownloadEnabled: false,
  milestoneInterval: 5,
  gistAutoSyncEnabled: false,
  gistId: '',
};

export const BackupPreferencesSchema = z.object({
  theme: z.enum(['dark', 'light']).default('dark'),
  layoutMode: z.enum(['notebook', 'split']).default('notebook'),
  manualLayoutPinned: z.boolean().default(false),
  splitRatio: z.number().min(28).max(68).default(44),
  scratchpadCode: z.string().default(''),
  backupSettings: BackupPublicSettingsSchema.default(
    DEFAULT_BACKUP_PUBLIC_SETTINGS,
  ),
});

export const BackupPayloadSchema = z.object({
  schemaVersion: z.literal(1),
  exportedAt: z.string(),
  appVersion: z.string().default(APP_VERSION),
  progress: z.record(z.string(), LessonProgressSchema),
  idbfsFiles: z.record(z.string(), IdbfsBackupEntrySchema).default({}),
  preferences: BackupPreferencesSchema,
  // Phase-2 full integration fields (backward-compatible with Phase-1 empty objects)
  notesByLesson: z
    .record(z.string(), z.union([z.string(), LessonNoteEntrySchema]))
    .default({}),
  timeStatsByLesson: z
    .record(z.string(), LessonTimeStatsSchema)
    .default({}),
  refactorHistoryByLesson: z
    .record(z.string(), LessonRefactorHistorySchema)
    .default({}),
  evolutionProgress: EvolutionProgressStateSchema.optional().default(
    createDefaultEvolutionProgress,
  ),
  practiceProgress: PracticeProgressSchema.optional().default(
    createDefaultPracticeProgress,
  ),
  reviewQueue: z.array(z.unknown()).default([]),
});

export type BackupPayload = z.infer<typeof BackupPayloadSchema>;
export type RestoreMode = 'merge' | 'overwrite';

export interface RestoreSummary {
  mode: RestoreMode;
  totalLessonsAfter: number;
  importedLessonsCount: number;
  newlyPassedCount: number;
  restoredIdbfsCount: number;
}

export interface FileSystemFileHandleLike {
  name: string;
  queryPermission?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<string>;
  requestPermission?: (opts?: { mode?: 'read' | 'readwrite' }) => Promise<string>;
  createWritable: () => Promise<{
    write: (data: string) => Promise<void>;
    close: () => Promise<void>;
  }>;
}

// ---------- Local-Only GitHub PAT (NEVER exported into JSON or Gists) ----------

export function getGitHubPat(): string {
  if (typeof window === 'undefined' || !window.localStorage) return '';
  try {
    return window.localStorage.getItem(GITHUB_PAT_LOCAL_ONLY_KEY) ?? '';
  } catch {
    return '';
  }
}

export function setGitHubPat(token: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const trimmed = token.trim();
    if (trimmed) {
      window.localStorage.setItem(GITHUB_PAT_LOCAL_ONLY_KEY, trimmed);
    } else {
      window.localStorage.removeItem(GITHUB_PAT_LOCAL_ONLY_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGitHubPat(): void {
  setGitHubPat('');
}

// ---------- Backup Public Settings ----------

export function loadBackupPublicSettings(): BackupPublicSettings {
  if (typeof window === 'undefined' || !window.localStorage) {
    return { ...DEFAULT_BACKUP_PUBLIC_SETTINGS };
  }
  try {
    const raw = window.localStorage.getItem(BACKUP_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_BACKUP_PUBLIC_SETTINGS };
    const parsed = BackupPublicSettingsSchema.safeParse(JSON.parse(raw));
    return parsed.success
      ? parsed.data
      : { ...DEFAULT_BACKUP_PUBLIC_SETTINGS };
  } catch {
    return { ...DEFAULT_BACKUP_PUBLIC_SETTINGS };
  }
}

export function saveBackupPublicSettings(
  settings: BackupPublicSettings,
): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(
      BACKUP_SETTINGS_STORAGE_KEY,
      JSON.stringify(settings),
    );
  } catch {
    // Ignore storage errors
  }
}

// ---------- Persistent Storage Request ----------

export async function requestPersistentStorage(): Promise<boolean> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.storage ||
    typeof navigator.storage.persist !== 'function'
  ) {
    return false;
  }
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

// ---------- IDBFS (/persistent) Safe Read / Restore ----------

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i] ?? 0);
  }
  return btoa(binary);
}

function base64ToUint8(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function decodeIdbfsContents(contents: unknown): {
  encoding: 'utf8' | 'base64';
  content: string;
} | null {
  if (!(contents instanceof Uint8Array)) return null;
  try {
    const text = new TextDecoder('utf-8', { fatal: true }).decode(contents);
    return { encoding: 'utf8', content: text };
  } catch {
    return { encoding: 'base64', content: uint8ToBase64(contents) };
  }
}

async function openExistingIdbfsDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || typeof window.indexedDB === 'undefined') {
    return null;
  }
  try {
    if (typeof window.indexedDB.databases === 'function') {
      const dbs = await window.indexedDB.databases();
      const exists = dbs.some((d) => d.name === IDBFS_DB_NAME);
      if (!exists) return null;
    } else {
      return null;
    }

    return await new Promise<IDBDatabase | null>((resolve) => {
      const req = window.indexedDB.open(IDBFS_DB_NAME);
      let aborted = false;
      req.onupgradeneeded = () => {
        aborted = true;
        req.transaction?.abort();
        resolve(null);
      };
      req.onsuccess = () => {
        if (aborted) return;
        const db = req.result;
        if (!db.objectStoreNames.contains(IDBFS_STORE_NAME)) {
          db.close();
          resolve(null);
          return;
        }
        resolve(db);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function readIdbfsPersistentFiles(): Promise<
  Record<string, IdbfsBackupEntry>
> {
  const db = await openExistingIdbfsDb();
  if (!db) return {};

  try {
    return await new Promise<Record<string, IdbfsBackupEntry>>((resolve) => {
      const tx = db.transaction(IDBFS_STORE_NAME, 'readonly');
      const store = tx.objectStore(IDBFS_STORE_NAME);
      const req = store.openCursor();
      const files: Record<string, IdbfsBackupEntry> = {};

      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) {
          resolve(files);
          return;
        }
        const key = String(cursor.key);
        const val = cursor.value as
          | { mode?: number; timestamp?: unknown; contents?: unknown }
          | undefined;
        const encoded = decodeIdbfsContents(val?.contents);
        if (encoded) {
          files[key] = {
            encoding: encoded.encoding,
            content: encoded.content,
            timestamp:
              val?.timestamp instanceof Date
                ? val.timestamp.toISOString()
                : typeof val?.timestamp === 'string'
                  ? val.timestamp
                  : undefined,
          };
        }
        cursor.continue();
      };
      req.onerror = () => resolve({});
    });
  } catch {
    return {};
  } finally {
    db.close();
  }
}

export async function restoreIdbfsPersistentFiles(
  entries: Record<string, IdbfsBackupEntry>,
  mode: RestoreMode,
): Promise<number> {
  const entryKeys = Object.keys(entries);
  if (entryKeys.length === 0 && mode !== 'overwrite') return 0;

  const db = await openExistingIdbfsDb();
  if (!db) return 0;

  try {
    return await new Promise<number>((resolve) => {
      const tx = db.transaction(IDBFS_STORE_NAME, 'readwrite');
      const store = tx.objectStore(IDBFS_STORE_NAME);

      if (mode === 'overwrite') {
        store.clear();
      }

      let restored = 0;
      const encoder = new TextEncoder();
      for (const [pathKey, entry] of Object.entries(entries)) {
        const bytes =
          entry.encoding === 'base64'
            ? base64ToUint8(entry.content)
            : encoder.encode(entry.content);
        store.put(
          {
            timestamp: entry.timestamp ? new Date(entry.timestamp) : new Date(),
            mode: 33206, // standard regular file mode (0100666)
            contents: bytes,
          },
          pathKey,
        );
        restored += 1;
      }

      tx.oncomplete = () => resolve(restored);
      tx.onerror = () => resolve(0);
    });
  } catch {
    return 0;
  } finally {
    db.close();
  }
}

// ---------- Build, Validate & Apply Backup JSON ----------

function readPreferencesForBackup(): BackupPayload['preferences'] {
  let theme: 'dark' | 'light' = 'dark';
  let layoutMode: 'notebook' | 'split' = 'notebook';
  let manualLayoutPinned = false;
  let splitRatio = 44;
  let scratchpadCode = '';

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      theme =
        window.localStorage.getItem(THEME_STORAGE_KEY) === 'light'
          ? 'light'
          : 'dark';
      const rawWs = window.localStorage.getItem(WORKSPACE_PREFS_STORAGE_KEY);
      if (rawWs) {
        const parsedWs = JSON.parse(rawWs) as {
          layoutMode?: string;
          manualLayoutPinned?: boolean;
          splitRatio?: number;
        };
        layoutMode = parsedWs.layoutMode === 'split' ? 'split' : 'notebook';
        manualLayoutPinned = Boolean(parsedWs.manualLayoutPinned);
        if (
          typeof parsedWs.splitRatio === 'number' &&
          Number.isFinite(parsedWs.splitRatio)
        ) {
          splitRatio = Math.min(68, Math.max(28, Math.round(parsedWs.splitRatio)));
        }
      }
      scratchpadCode =
        window.localStorage.getItem(SCRATCHPAD_STORAGE_KEY) ?? '';
    } catch {
      // Fallback to defaults
    }
  }

  return {
    theme,
    layoutMode,
    manualLayoutPinned,
    splitRatio,
    scratchpadCode,
    backupSettings: loadBackupPublicSettings(),
  };
}

export async function buildBackupPayload(): Promise<BackupPayload> {
  const progress = loadAllLessonProgress();
  const idbfsFiles = await readIdbfsPersistentFiles();
  const preferences = readPreferencesForBackup();
  const notesByLesson = loadAllLessonNotes();
  const timeStatsByLesson = loadAllTimeStats();
  const refactorHistoryByLesson = loadAllRefactorHistories();
  const evolutionProgress = loadEvolutionProgress();
  const { progress: practiceProgress, reviewQueue } = splitPracticeState(
    loadPracticeState(),
  );

  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    appVersion: APP_VERSION,
    progress,
    idbfsFiles,
    preferences,
    notesByLesson,
    timeStatsByLesson,
    refactorHistoryByLesson,
    evolutionProgress,
    practiceProgress,
    reviewQueue,
  };
}

export function serializeBackupPayload(payload: BackupPayload): string {
  return JSON.stringify(payload, null, 2);
}

export function getDatedBackupFileName(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `pyvn-backup-${yyyy}-${mm}-${dd}.json`;
}

export function triggerBackupJsonDownload(
  payload: BackupPayload,
  fileName: string = getDatedBackupFileName(),
): void {
  if (typeof document === 'undefined') return;
  const jsonText = serializeBackupPayload(payload);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function parseAndValidateBackupJson(
  rawText: string,
): { ok: true; payload: BackupPayload } | { ok: false; errorVi: string } {
  let rawJson: unknown;
  try {
    rawJson = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      errorVi: 'Tệp không phải JSON hợp lệ. Vui lòng kiểm tra lại định dạng tệp.',
    };
  }

  const parsed = BackupPayloadSchema.safeParse(rawJson);
  if (!parsed.success) {
    return {
      ok: false,
      errorVi:
        'Cấu trúc tệp sao lưu không khớp chuẩn PyVN Academy (schemaVersion: 1).',
    };
  }

  return { ok: true, payload: parsed.data };
}

function toTimestampMs(iso: string | undefined): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

export function mergeLessonProgressMaps(
  localMap: Record<string, LessonProgress>,
  incomingMap: Record<string, LessonProgress>,
): Record<string, LessonProgress> {
  const merged: Record<string, LessonProgress> = { ...localMap };

  for (const [lessonId, inc] of Object.entries(incomingMap)) {
    const loc = localMap[lessonId];
    if (!loc) {
      merged[lessonId] = { ...inc };
      continue;
    }

    const locTime = toTimestampMs(loc.updatedAt);
    const incTime = toTimestampMs(inc.updatedAt);
    const incomingIsNewer = incTime > locTime;

    const chosenFiles =
      inc.codingPassed && !loc.codingPassed
        ? { ...inc.savedFiles }
        : loc.codingPassed && !inc.codingPassed
          ? { ...loc.savedFiles }
          : incomingIsNewer
            ? { ...inc.savedFiles }
            : { ...loc.savedFiles };

    const combinedCodingPassed = loc.codingPassed || inc.codingPassed;
    const mergedBestScore =
      typeof loc.bestScore === 'number' && typeof inc.bestScore === 'number'
        ? Math.max(loc.bestScore, inc.bestScore)
        : (loc.bestScore ?? inc.bestScore);
    const mergedGuidedSteps = Array.from(
      new Set([
        ...(loc.completedGuidedSteps ?? []),
        ...(inc.completedGuidedSteps ?? []),
      ]),
    );

    merged[lessonId] = {
      lessonId,
      predictPassed: loc.predictPassed || inc.predictPassed,
      parsonsPassed: loc.parsonsPassed || inc.parsonsPassed,
      codingPassed: combinedCodingPassed,
      unlockedHintLevel: Math.max(
        loc.unlockedHintLevel,
        inc.unlockedHintLevel,
      ),
      savedFiles:
        Object.keys(chosenFiles).length > 0 ? chosenFiles : { ...loc.savedFiles },
      completedGuidedSteps:
        mergedGuidedSteps.length > 0 ? mergedGuidedSteps : undefined,
      challengeMode: incomingIsNewer
        ? (inc.challengeMode ?? loc.challengeMode)
        : (loc.challengeMode ?? inc.challengeMode),
      firstTryCleanPass: Boolean(loc.firstTryCleanPass || inc.firstTryCleanPass),
      fastTracked: combinedCodingPassed
        ? false
        : Boolean(loc.fastTracked || inc.fastTracked),
      bestScore: mergedBestScore,
      updatedAt: incomingIsNewer ? inc.updatedAt : loc.updatedAt,
    };
  }

  return merged;
}

export function mergeNotesMaps(
  localMap: Record<string, LessonNoteEntry>,
  incomingMap: Record<string, string | LessonNoteEntry>,
): Record<string, LessonNoteEntry> {
  const merged: Record<string, LessonNoteEntry> = { ...localMap };
  for (const [lessonId, rawInc] of Object.entries(incomingMap)) {
    const inc = normalizeLessonNoteEntry(rawInc);
    const loc = merged[lessonId];
    if (!loc) {
      if (
        inc.contentMd.trim() ||
        inc.tags.length > 0 ||
        inc.selfCheckQuestion.trim()
      ) {
        merged[lessonId] = inc;
      }
      continue;
    }
    const locTime = toTimestampMs(loc.updatedAt);
    const incTime = toTimestampMs(inc.updatedAt);
    const newer = incTime > locTime ? inc : loc;
    const older = incTime > locTime ? loc : inc;
    merged[lessonId] = {
      contentMd: newer.contentMd.trim() ? newer.contentMd : older.contentMd,
      tags: Array.from(new Set([...loc.tags, ...inc.tags])),
      selfCheckQuestion:
        newer.selfCheckQuestion.trim() || older.selfCheckQuestion.trim(),
      updatedAt: incTime > locTime ? inc.updatedAt : loc.updatedAt,
    };
  }
  return merged;
}

export function mergeTimeStatsMaps(
  localMap: Record<string, LessonTimeStats>,
  incomingMap: Record<string, LessonTimeStats>,
): Record<string, LessonTimeStats> {
  const merged: Record<string, LessonTimeStats> = { ...localMap };
  for (const [lessonId, inc] of Object.entries(incomingMap)) {
    const loc = merged[lessonId];
    if (!loc) {
      merged[lessonId] = { ...inc };
      continue;
    }
    const locTime = toTimestampMs(loc.updatedAt);
    const incTime = toTimestampMs(inc.updatedAt);
    const bestSolveSeconds =
      loc.bestSolveSeconds !== null && inc.bestSolveSeconds !== null
        ? Math.min(loc.bestSolveSeconds, inc.bestSolveSeconds)
        : (loc.bestSolveSeconds ?? inc.bestSolveSeconds);

    merged[lessonId] = {
      totalPracticeSeconds: Math.max(
        loc.totalPracticeSeconds,
        inc.totalPracticeSeconds,
      ),
      lastSolveSeconds:
        incTime > locTime
          ? (inc.lastSolveSeconds ?? loc.lastSolveSeconds)
          : (loc.lastSolveSeconds ?? inc.lastSolveSeconds),
      bestSolveSeconds,
      overtimeCount: Math.max(loc.overtimeCount, inc.overtimeCount),
      sessionsCount: Math.max(loc.sessionsCount, inc.sessionsCount),
      updatedAt: incTime > locTime ? inc.updatedAt : loc.updatedAt,
    };
  }
  return merged;
}

export function mergeRefactorHistoryMaps(
  localMap: Record<string, LessonRefactorHistory>,
  incomingMap: Record<string, LessonRefactorHistory>,
): Record<string, LessonRefactorHistory> {
  const merged: Record<string, LessonRefactorHistory> = { ...localMap };
  for (const [lessonId, inc] of Object.entries(incomingMap)) {
    const loc = merged[lessonId];
    if (!loc) {
      merged[lessonId] = { ...inc };
      continue;
    }
    const locTime = toTimestampMs(loc.updatedAt);
    const incTime = toTimestampMs(inc.updatedAt);

    // Earliest firstPass
    let firstPass = loc.firstPass ?? inc.firstPass;
    if (loc.firstPass && inc.firstPass) {
      firstPass =
        toTimestampMs(inc.firstPass.savedAt) <
        toTimestampMs(loc.firstPass.savedAt)
          ? inc.firstPass
          : loc.firstPass;
    }

    // Cleanest bestRefactor (lowest SLOC, then lowest nesting)
    let bestRefactor = loc.bestRefactor ?? inc.bestRefactor;
    if (loc.bestRefactor && inc.bestRefactor) {
      const incBetter =
        inc.bestRefactor.sloc < loc.bestRefactor.sloc ||
        (inc.bestRefactor.sloc === loc.bestRefactor.sloc &&
          inc.bestRefactor.maxNesting < loc.bestRefactor.maxNesting);
      bestRefactor = incBetter ? inc.bestRefactor : loc.bestRefactor;
    }

    merged[lessonId] = {
      firstPass,
      bestRefactor,
      refactorCount: Math.max(loc.refactorCount, inc.refactorCount),
      peekedBeforePass: loc.peekedBeforePass || inc.peekedBeforePass,
      updatedAt: incTime > locTime ? inc.updatedAt : loc.updatedAt,
    };
  }
  return merged;
}

export async function applyBackupPayload(
  payload: BackupPayload,
  mode: RestoreMode,
): Promise<RestoreSummary> {
  const localProgress = loadAllLessonProgress();
  const nextProgress =
    mode === 'overwrite'
      ? { ...payload.progress }
      : mergeLessonProgressMaps(localProgress, payload.progress);

  const prevPassedCount = Object.values(localProgress).filter(
    (p) => p.codingPassed,
  ).length;
  const nextPassedCount = Object.values(nextProgress).filter(
    (p) => p.codingPassed,
  ).length;

  replaceAllLessonProgress(nextProgress);

  const parseIncomingReviewQueue = (raw: unknown[] | undefined): ReviewEntry[] => {
    const parsed: ReviewEntry[] = [];
    for (const item of raw ?? []) {
      const check = ReviewEntrySchema.safeParse(item);
      if (check.success) parsed.push(check.data);
    }
    return parsed;
  };

  // Sync Phase-2 study data & Practice/Active Recall data
  if (mode === 'overwrite') {
    const cleanNotes: Record<string, LessonNoteEntry> = {};
    for (const [id, entry] of Object.entries(payload.notesByLesson ?? {})) {
      cleanNotes[id] = normalizeLessonNoteEntry(entry);
    }
    replaceAllLessonNotes(cleanNotes);
    replaceAllTimeStats(payload.timeStatsByLesson ?? {});
    replaceAllRefactorHistories(payload.refactorHistoryByLesson ?? {});
    saveEvolutionProgress(
      payload.evolutionProgress ?? createDefaultEvolutionProgress(),
    );
    savePracticeState(
      joinPracticeState(
        payload.practiceProgress ?? createDefaultPracticeProgress(),
        parseIncomingReviewQueue(payload.reviewQueue),
      ),
    );
  } else {
    replaceAllLessonNotes(
      mergeNotesMaps(loadAllLessonNotes(), payload.notesByLesson ?? {}),
    );
    replaceAllTimeStats(
      mergeTimeStatsMaps(loadAllTimeStats(), payload.timeStatsByLesson ?? {}),
    );
    replaceAllRefactorHistories(
      mergeRefactorHistoryMaps(
        loadAllRefactorHistories(),
        payload.refactorHistoryByLesson ?? {},
      ),
    );
    saveEvolutionProgress(
      mergeEvolutionProgressStates(
        loadEvolutionProgress(),
        payload.evolutionProgress ?? createDefaultEvolutionProgress(),
      ),
    );
    const localPractice = splitPracticeState(loadPracticeState());
    savePracticeState(
      joinPracticeState(
        mergePracticeProgress(
          localPractice.progress,
          payload.practiceProgress ?? createDefaultPracticeProgress(),
        ),
        mergeReviewQueues(
          localPractice.reviewQueue,
          parseIncomingReviewQueue(payload.reviewQueue),
        ),
      ),
    );
  }

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const prefs = payload.preferences;
      if (mode === 'overwrite' || !window.localStorage.getItem(THEME_STORAGE_KEY)) {
        window.localStorage.setItem(THEME_STORAGE_KEY, prefs.theme);
        document.documentElement.dataset.theme = prefs.theme;
      }
      if (
        mode === 'overwrite' ||
        !window.localStorage.getItem(WORKSPACE_PREFS_STORAGE_KEY)
      ) {
        window.localStorage.setItem(
          WORKSPACE_PREFS_STORAGE_KEY,
          JSON.stringify({
            layoutMode: prefs.layoutMode,
            manualLayoutPinned: prefs.manualLayoutPinned,
            splitRatio: prefs.splitRatio,
          }),
        );
      }
      if (
        prefs.scratchpadCode &&
        (mode === 'overwrite' ||
          !window.localStorage.getItem(SCRATCHPAD_STORAGE_KEY))
      ) {
        window.localStorage.setItem(
          SCRATCHPAD_STORAGE_KEY,
          prefs.scratchpadCode,
        );
      }
      if (mode === 'overwrite') {
        saveBackupPublicSettings(prefs.backupSettings);
      }
    } catch {
      // Ignore storage errors
    }
  }

  const restoredIdbfsCount = await restoreIdbfsPersistentFiles(
    payload.idbfsFiles,
    mode,
  );

  return {
    mode,
    totalLessonsAfter: Object.keys(nextProgress).length,
    importedLessonsCount: Object.keys(payload.progress).length,
    newlyPassedCount: Math.max(0, nextPassedCount - prevPassedCount),
    restoredIdbfsCount,
  };
}

// ---------- Layer 1: File System Access API + IndexedDB Handle Store ----------

export function supportsFileSystemAccess(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as Window & { showSaveFilePicker?: unknown })
      .showSaveFilePicker === 'function'
  );
}

export async function pickBackupSaveFile(): Promise<FileSystemFileHandleLike | null> {
  const picker = (
    window as Window & {
      showSaveFilePicker?: (opts: unknown) => Promise<FileSystemFileHandleLike>;
    }
  ).showSaveFilePicker;
  if (typeof picker !== 'function') return null;

  return picker({
    suggestedName: 'pyvn-academy-backup.json',
    types: [
      {
        description: 'Tệp sao lưu PyVN Academy (JSON)',
        accept: { 'application/json': ['.json'] },
      },
    ],
  });
}

function openHandleDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || typeof window.indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(HANDLE_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(HANDLE_STORE_NAME)) {
          db.createObjectStore(HANDLE_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveLinkedFileHandle(
  handle: FileSystemFileHandleLike,
): Promise<void> {
  const db = await openHandleDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(HANDLE_STORE_NAME, 'readwrite');
      tx.objectStore(HANDLE_STORE_NAME).put(handle, LINKED_FILE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } finally {
    db.close();
  }
}

export async function loadLinkedFileHandle(): Promise<FileSystemFileHandleLike | null> {
  const db = await openHandleDb();
  if (!db) return null;
  try {
    return await new Promise<FileSystemFileHandleLike | null>((resolve) => {
      const tx = db.transaction(HANDLE_STORE_NAME, 'readonly');
      const req = tx.objectStore(HANDLE_STORE_NAME).get(LINKED_FILE_KEY);
      req.onsuccess = () =>
        resolve((req.result as FileSystemFileHandleLike | undefined) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  } finally {
    db.close();
  }
}

export async function clearLinkedFileHandle(): Promise<void> {
  const db = await openHandleDb();
  if (!db) return;
  try {
    await new Promise<void>((resolve) => {
      const tx = db.transaction(HANDLE_STORE_NAME, 'readwrite');
      tx.objectStore(HANDLE_STORE_NAME).delete(LINKED_FILE_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } finally {
    db.close();
  }
}

export async function queryHandlePermission(
  handle: FileSystemFileHandleLike,
): Promise<'granted' | 'prompt' | 'denied'> {
  if (typeof handle.queryPermission !== 'function') return 'granted';
  try {
    const state = await handle.queryPermission({ mode: 'readwrite' });
    if (state === 'granted' || state === 'denied') return state;
    return 'prompt';
  } catch {
    return 'prompt';
  }
}

export async function requestHandlePermission(
  handle: FileSystemFileHandleLike,
): Promise<boolean> {
  if (typeof handle.requestPermission !== 'function') return true;
  try {
    const state = await handle.requestPermission({ mode: 'readwrite' });
    return state === 'granted';
  } catch {
    return false;
  }
}

export async function writeBackupToHandle(
  handle: FileSystemFileHandleLike,
  payload: BackupPayload,
): Promise<void> {
  const writable = await handle.createWritable();
  await writable.write(serializeBackupPayload(payload));
  await writable.close();
}

// ---------- Layer 2: GitHub Secret Gist Sync ----------

export class GistSyncError extends Error {
  readonly code: 'auth' | 'not_found' | 'offline' | 'invalid' | 'unknown';
  readonly status?: number;

  constructor(
    message: string,
    code: 'auth' | 'not_found' | 'offline' | 'invalid' | 'unknown',
    status?: number,
  ) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function classifyGistHttpError(status: number): GistSyncError {
  if (status === 401 || status === 403) {
    return new GistSyncError(
      `GitHub từ chối xác thực (HTTP ${status}). Kiểm tra lại Personal Access Token có quyền "gist".`,
      'auth',
      status,
    );
  }
  if (status === 404) {
    return new GistSyncError(
      'Không tìm thấy Gist ID này (HTTP 404). Hãy kiểm tra lại ID hoặc tạo Secret Gist mới.',
      'not_found',
      status,
    );
  }
  return new GistSyncError(
    `Lỗi kết nối GitHub Gist (HTTP ${status}).`,
    'unknown',
    status,
  );
}

export async function createSecretBackupGist(
  pat: string,
  payload: BackupPayload,
): Promise<{ gistId: string; htmlUrl: string }> {
  const token = pat.trim();
  if (!token) {
    throw new GistSyncError('Vui lòng nhập GitHub Personal Access Token.', 'auth');
  }

  let resp: Response;
  try {
    resp = await fetch('https://api.github.com/gists', {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        description: 'PyVN Academy — Bản sao lưu tự động (Secret Gist)',
        public: false,
        files: {
          [GIST_FILE_NAME]: {
            content: serializeBackupPayload(payload),
          },
        },
      }),
    });
  } catch {
    throw new GistSyncError(
      'Đang ngoại tuyến hoặc không thể kết nối tới GitHub API.',
      'offline',
    );
  }

  if (!resp.ok) {
    throw classifyGistHttpError(resp.status);
  }

  const data = (await resp.json()) as { id?: string; html_url?: string };
  if (!data.id) {
    throw new GistSyncError('GitHub không trả về Gist ID hợp lệ.', 'invalid');
  }

  return { gistId: data.id, htmlUrl: data.html_url ?? '' };
}

export async function pushBackupToGist(
  pat: string,
  gistId: string,
  payload: BackupPayload,
): Promise<void> {
  const token = pat.trim();
  const cleanId = gistId.trim();
  if (!token || !cleanId) {
    throw new GistSyncError(
      'Thiếu GitHub Token hoặc Gist ID để đồng bộ.',
      'auth',
    );
  }

  let resp: Response;
  try {
    resp = await fetch(
      `https://api.github.com/gists/${encodeURIComponent(cleanId)}`,
      {
        method: 'PATCH',
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          files: {
            [GIST_FILE_NAME]: {
              content: serializeBackupPayload(payload),
            },
          },
        }),
      },
    );
  } catch {
    throw new GistSyncError(
      'Đang ngoại tuyến — hệ thống sẽ tự đẩy lại khi có mạng.',
      'offline',
    );
  }

  if (!resp.ok) {
    throw classifyGistHttpError(resp.status);
  }
}

export async function pullBackupFromGist(
  pat: string,
  gistId: string,
): Promise<BackupPayload> {
  const token = pat.trim();
  const cleanId = gistId.trim();
  if (!cleanId) {
    throw new GistSyncError('Vui lòng nhập Gist ID để tải về.', 'invalid');
  }

  let resp: Response;
  try {
    resp = await fetch(
      `https://api.github.com/gists/${encodeURIComponent(cleanId)}`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/vnd.github+json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
    );
  } catch {
    throw new GistSyncError(
      'Đang ngoại tuyến hoặc không thể kết nối tới GitHub API.',
      'offline',
    );
  }

  if (!resp.ok) {
    throw classifyGistHttpError(resp.status);
  }

  const data = (await resp.json()) as {
    files?: Record<string, { content?: string; raw_url?: string }>;
  };
  const gistFile =
    data.files?.[GIST_FILE_NAME] ?? Object.values(data.files ?? {})[0];
  if (!gistFile?.content) {
    throw new GistSyncError(
      'Secret Gist này không chứa tệp pyvn-academy-backup.json hợp lệ.',
      'invalid',
    );
  }

  const validated = parseAndValidateBackupJson(gistFile.content);
  if (!validated.ok) {
    throw new GistSyncError(validated.errorVi, 'invalid');
  }

  return validated.payload;
}
