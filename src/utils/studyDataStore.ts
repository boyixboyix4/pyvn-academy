import { z } from 'zod';
import type { ModuleMeta } from '../content/catalog';

export const NOTES_STORAGE_KEY = 'pyvn_academy_notes_v1';
export const TIME_STATS_STORAGE_KEY = 'pyvn_academy_time_stats_v1';
export const REFACTOR_HISTORY_STORAGE_KEY = 'pyvn_academy_refactor_history_v1';
export const STUDY_DATA_UPDATED_EVENT = 'pyvn-study-data-updated';

export const NOTE_QUICK_TAGS = ['#bay-hay-gap', '#pythonic', '#can-on'] as const;

export const LessonNoteEntrySchema = z.object({
  contentMd: z.string().default(''),
  tags: z.array(z.string()).default([]),
  selfCheckQuestion: z.string().default(''),
  updatedAt: z.string().default(() => new Date().toISOString()),
});

export type LessonNoteEntry = z.infer<typeof LessonNoteEntrySchema>;

export const CodeSnapshotSchema = z.object({
  code: z.string(),
  sloc: z.number().int().min(0),
  maxNesting: z.number().int().min(0),
  savedAt: z.string(),
});

export type CodeSnapshot = z.infer<typeof CodeSnapshotSchema>;

export const LessonRefactorHistorySchema = z.object({
  firstPass: CodeSnapshotSchema.nullable().default(null),
  bestRefactor: CodeSnapshotSchema.nullable().default(null),
  refactorCount: z.number().int().min(0).default(0),
  peekedBeforePass: z.boolean().default(false),
  updatedAt: z.string().default(() => new Date().toISOString()),
});

export type LessonRefactorHistory = z.infer<typeof LessonRefactorHistorySchema>;

export const LessonTimeStatsSchema = z.object({
  totalPracticeSeconds: z.number().int().min(0).default(0),
  lastSolveSeconds: z.number().int().min(0).nullable().default(null),
  bestSolveSeconds: z.number().int().min(0).nullable().default(null),
  overtimeCount: z.number().int().min(0).default(0),
  sessionsCount: z.number().int().min(0).default(0),
  updatedAt: z.string().default(() => new Date().toISOString()),
});

export type LessonTimeStats = z.infer<typeof LessonTimeStatsSchema>;

function dispatchStudyDataUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STUDY_DATA_UPDATED_EVENT));
  }
}

function readLocalJsonRecord<T>(key: string): Record<string, T> {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, T>;
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalJsonRecord(key: string, data: unknown): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

// ---------- Per-Lesson Markdown Notes ----------

export function extractSelfCheckFromMarkdown(md: string): string {
  const match = /###\s*Câu hỏi tự kiểm tra\s*\r?\n([\s\S]*?)(?=\r?\n###\s|$)/i.exec(
    md,
  );
  if (!match?.[1]) return '';
  return match[1].trim();
}

export function normalizeLessonNoteEntry(
  raw: string | Partial<LessonNoteEntry> | undefined,
): LessonNoteEntry {
  if (typeof raw === 'string') {
    return {
      contentMd: raw,
      tags: [],
      selfCheckQuestion: extractSelfCheckFromMarkdown(raw),
      updatedAt: new Date(0).toISOString(),
    };
  }
  const parsed = LessonNoteEntrySchema.safeParse(raw ?? {});
  if (!parsed.success) {
    return {
      contentMd: '',
      tags: [],
      selfCheckQuestion: '',
      updatedAt: new Date(0).toISOString(),
    };
  }
  return {
    ...parsed.data,
    selfCheckQuestion:
      parsed.data.selfCheckQuestion ||
      extractSelfCheckFromMarkdown(parsed.data.contentMd),
  };
}

export function loadAllLessonNotes(): Record<string, LessonNoteEntry> {
  const raw = readLocalJsonRecord<string | Partial<LessonNoteEntry>>(
    NOTES_STORAGE_KEY,
  );
  const out: Record<string, LessonNoteEntry> = {};
  for (const [lessonId, val] of Object.entries(raw)) {
    const norm = normalizeLessonNoteEntry(val);
    if (
      norm.contentMd.trim().length > 0 ||
      norm.tags.length > 0 ||
      norm.selfCheckQuestion.trim().length > 0
    ) {
      out[lessonId] = norm;
    }
  }
  return out;
}

export function loadLessonNote(lessonId: string): LessonNoteEntry {
  const all = loadAllLessonNotes();
  return (
    all[lessonId] ?? {
      contentMd: '',
      tags: [],
      selfCheckQuestion: '',
      updatedAt: '',
    }
  );
}

export function saveLessonNote(
  lessonId: string,
  entry: Omit<LessonNoteEntry, 'updatedAt'> & { updatedAt?: string },
): LessonNoteEntry {
  const all = loadAllLessonNotes();
  const contentMd = entry.contentMd;
  const selfCheckQuestion =
    entry.selfCheckQuestion.trim() || extractSelfCheckFromMarkdown(contentMd);
  const cleanedTags = Array.from(new Set(entry.tags.filter(Boolean)));

  if (
    contentMd.trim().length === 0 &&
    cleanedTags.length === 0 &&
    selfCheckQuestion.length === 0
  ) {
    delete all[lessonId];
    writeLocalJsonRecord(NOTES_STORAGE_KEY, all);
    dispatchStudyDataUpdated();
    return { contentMd: '', tags: [], selfCheckQuestion: '', updatedAt: '' };
  }

  const saved: LessonNoteEntry = {
    contentMd,
    tags: cleanedTags,
    selfCheckQuestion,
    updatedAt: entry.updatedAt ?? new Date().toISOString(),
  };
  all[lessonId] = saved;
  writeLocalJsonRecord(NOTES_STORAGE_KEY, all);
  dispatchStudyDataUpdated();
  return saved;
}

export function appendToLessonNote(
  lessonId: string,
  markdownBlock: string,
  tagsToAdd: string[] = [],
): LessonNoteEntry {
  const existing = loadLessonNote(lessonId);
  const trimmedBlock = markdownBlock.trim();
  const nextContent = existing.contentMd.trim()
    ? `${existing.contentMd.trimEnd()}\n\n${trimmedBlock}`
    : trimmedBlock;
  const nextTags = Array.from(new Set([...existing.tags, ...tagsToAdd]));

  return saveLessonNote(lessonId, {
    contentMd: nextContent,
    tags: nextTags,
    selfCheckQuestion: existing.selfCheckQuestion,
  });
}

export function replaceAllLessonNotes(
  map: Record<string, LessonNoteEntry>,
): void {
  const clean: Record<string, LessonNoteEntry> = {};
  for (const [id, entry] of Object.entries(map)) {
    const norm = normalizeLessonNoteEntry(entry);
    if (
      norm.contentMd.trim() ||
      norm.tags.length > 0 ||
      norm.selfCheckQuestion.trim()
    ) {
      clean[id] = norm;
    }
  }
  writeLocalJsonRecord(NOTES_STORAGE_KEY, clean);
  dispatchStudyDataUpdated();
}

export function buildNotesMarkdownExport(
  modules: ModuleMeta[],
  notesMap: Record<string, LessonNoteEntry>,
): string {
  const lines: string[] = [
    '# Sổ Tay Học Python — PyVN Academy',
    '',
    `> Xuất lúc: ${new Date().toLocaleString('vi-VN')}`,
    '',
  ];

  let exportedCount = 0;
  for (const mod of modules) {
    const modEntries: string[] = [];
    for (const lesson of mod.lessons) {
      const note = notesMap[lesson.id];
      if (!note) continue;
      const hasBody =
        note.contentMd.trim().length > 0 ||
        note.selfCheckQuestion.trim().length > 0;
      if (!hasBody && note.tags.length === 0) continue;

      exportedCount += 1;
      modEntries.push(`### ${lesson.id} — ${lesson.titleVi}`);
      if (note.tags.length > 0) {
        modEntries.push(`Thẻ: ${note.tags.join(' ')}`);
      }
      if (note.contentMd.trim()) {
        modEntries.push('', note.contentMd.trim());
      }
      if (
        note.selfCheckQuestion.trim() &&
        !note.contentMd.includes(note.selfCheckQuestion.trim())
      ) {
        modEntries.push(
          '',
          '#### Câu hỏi tự kiểm tra',
          note.selfCheckQuestion.trim(),
        );
      }
      modEntries.push('');
    }

    if (modEntries.length > 0) {
      lines.push(`## ${mod.titleVi}`, '', ...modEntries, '---', '');
    }
  }

  if (exportedCount === 0) {
    lines.push('_Chưa có ghi chú nào được lưu._', '');
  }

  return lines.join('\n');
}

export function triggerNotesMarkdownDownload(
  modules: ModuleMeta[],
  notesMap: Record<string, LessonNoteEntry>,
  date: Date = new Date(),
): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const fileName = `pyvn-notes-${yyyy}-${mm}-${dd}.md`;

  if (typeof document !== 'undefined') {
    const mdText = buildNotesMarkdownExport(modules, notesMap);
    const blob = new Blob([mdText], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return fileName;
}

// ---------- Refactor History ----------

export function countPythonSloc(code: string): number {
  let count = 0;
  for (const raw of code.split(/\r?\n/)) {
    const trimmed = raw.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      count += 1;
    }
  }
  return count;
}

export function loadAllRefactorHistories(): Record<
  string,
  LessonRefactorHistory
> {
  const raw = readLocalJsonRecord<Partial<LessonRefactorHistory>>(
    REFACTOR_HISTORY_STORAGE_KEY,
  );
  const out: Record<string, LessonRefactorHistory> = {};
  for (const [id, entry] of Object.entries(raw)) {
    const parsed = LessonRefactorHistorySchema.safeParse(entry);
    if (parsed.success) {
      out[id] = parsed.data;
    }
  }
  return out;
}

export function loadLessonRefactorHistory(
  lessonId: string,
): LessonRefactorHistory | null {
  return loadAllRefactorHistories()[lessonId] ?? null;
}

function isBetterSnapshot(
  candidate: CodeSnapshot,
  currentBest: CodeSnapshot | null,
): boolean {
  if (!currentBest) return true;
  if (candidate.sloc !== currentBest.sloc) {
    return candidate.sloc < currentBest.sloc;
  }
  if (candidate.maxNesting !== currentBest.maxNesting) {
    return candidate.maxNesting < currentBest.maxNesting;
  }
  return candidate.code.length < currentBest.code.length;
}

export function recordFirstPassOrRefactor(
  lessonId: string,
  code: string,
  sloc?: number,
  maxNesting?: number,
): LessonRefactorHistory {
  const all = loadAllRefactorHistories();
  const existing = all[lessonId];
  const nowIso = new Date().toISOString();
  const snapshot: CodeSnapshot = {
    code,
    sloc: sloc ?? countPythonSloc(code),
    maxNesting: maxNesting ?? 0,
    savedAt: nowIso,
  };

  if (!existing || !existing.firstPass) {
    const created: LessonRefactorHistory = {
      firstPass: snapshot,
      bestRefactor: snapshot,
      refactorCount: existing?.refactorCount ?? 0,
      peekedBeforePass: existing?.peekedBeforePass ?? false,
      updatedAt: nowIso,
    };
    all[lessonId] = created;
    writeLocalJsonRecord(REFACTOR_HISTORY_STORAGE_KEY, all);
    dispatchStudyDataUpdated();
    return created;
  }

  const changedCode = existing.bestRefactor?.code.trim() !== code.trim();
  const nextBest = isBetterSnapshot(snapshot, existing.bestRefactor)
    ? snapshot
    : existing.bestRefactor;

  const updated: LessonRefactorHistory = {
    firstPass: existing.firstPass,
    bestRefactor: nextBest,
    refactorCount: changedCode
      ? existing.refactorCount + 1
      : existing.refactorCount,
    peekedBeforePass: existing.peekedBeforePass,
    updatedAt: nowIso,
  };
  all[lessonId] = updated;
  writeLocalJsonRecord(REFACTOR_HISTORY_STORAGE_KEY, all);
  dispatchStudyDataUpdated();
  return updated;
}

export function markPeekedSolutionBeforePass(
  lessonId: string,
): LessonRefactorHistory {
  const all = loadAllRefactorHistories();
  const existing = all[lessonId];
  const next: LessonRefactorHistory = {
    firstPass: existing?.firstPass ?? null,
    bestRefactor: existing?.bestRefactor ?? null,
    refactorCount: existing?.refactorCount ?? 0,
    peekedBeforePass: true,
    updatedAt: new Date().toISOString(),
  };
  all[lessonId] = next;
  writeLocalJsonRecord(REFACTOR_HISTORY_STORAGE_KEY, all);
  dispatchStudyDataUpdated();
  return next;
}

export function replaceAllRefactorHistories(
  map: Record<string, LessonRefactorHistory>,
): void {
  const clean: Record<string, LessonRefactorHistory> = {};
  for (const [id, entry] of Object.entries(map)) {
    const parsed = LessonRefactorHistorySchema.safeParse(entry);
    if (parsed.success) {
      clean[id] = parsed.data;
    }
  }
  writeLocalJsonRecord(REFACTOR_HISTORY_STORAGE_KEY, clean);
  dispatchStudyDataUpdated();
}

// ---------- Exercise Time Stats ----------

export function loadAllTimeStats(): Record<string, LessonTimeStats> {
  const raw = readLocalJsonRecord<Partial<LessonTimeStats>>(
    TIME_STATS_STORAGE_KEY,
  );
  const out: Record<string, LessonTimeStats> = {};
  for (const [id, entry] of Object.entries(raw)) {
    const parsed = LessonTimeStatsSchema.safeParse(entry);
    if (parsed.success) {
      out[id] = parsed.data;
    }
  }
  return out;
}

export function loadLessonTimeStats(lessonId: string): LessonTimeStats | null {
  return loadAllTimeStats()[lessonId] ?? null;
}

export function recordExerciseTimeSession(
  lessonId: string,
  params: {
    elapsedSeconds: number;
    didPass: boolean;
    wentOvertime: boolean;
  },
): LessonTimeStats {
  const secs = Math.max(0, Math.round(params.elapsedSeconds));
  const all = loadAllTimeStats();
  const existing = all[lessonId];
  const nowIso = new Date().toISOString();

  const prevBest = existing?.bestSolveSeconds ?? null;
  const nextBest = params.didPass
    ? prevBest === null
      ? secs
      : Math.min(prevBest, secs)
    : prevBest;

  const updated: LessonTimeStats = {
    totalPracticeSeconds: (existing?.totalPracticeSeconds ?? 0) + secs,
    lastSolveSeconds: params.didPass ? secs : (existing?.lastSolveSeconds ?? null),
    bestSolveSeconds: nextBest,
    overtimeCount:
      (existing?.overtimeCount ?? 0) + (params.wentOvertime ? 1 : 0),
    sessionsCount: (existing?.sessionsCount ?? 0) + 1,
    updatedAt: nowIso,
  };

  all[lessonId] = updated;
  writeLocalJsonRecord(TIME_STATS_STORAGE_KEY, all);
  dispatchStudyDataUpdated();
  return updated;
}

export function replaceAllTimeStats(
  map: Record<string, LessonTimeStats>,
): void {
  const clean: Record<string, LessonTimeStats> = {};
  for (const [id, entry] of Object.entries(map)) {
    const parsed = LessonTimeStatsSchema.safeParse(entry);
    if (parsed.success) {
      clean[id] = parsed.data;
    }
  }
  writeLocalJsonRecord(TIME_STATS_STORAGE_KEY, clean);
  dispatchStudyDataUpdated();
}

export interface GlobalTimeSummary {
  totalPracticeSeconds: number;
  trackedLessonsCount: number;
  solvedWithTimeCount: number;
  averageSolveSeconds: number | null;
  fastestSolveSeconds: number | null;
  totalOvertimeCount: number;
}

export function computeGlobalTimeSummary(
  map: Record<string, LessonTimeStats>,
): GlobalTimeSummary {
  const entries = Object.values(map);
  let totalPracticeSeconds = 0;
  let totalOvertimeCount = 0;
  const solveTimes: number[] = [];

  for (const item of entries) {
    totalPracticeSeconds += item.totalPracticeSeconds;
    totalOvertimeCount += item.overtimeCount;
    if (item.bestSolveSeconds !== null) {
      solveTimes.push(item.bestSolveSeconds);
    }
  }

  return {
    totalPracticeSeconds,
    trackedLessonsCount: entries.length,
    solvedWithTimeCount: solveTimes.length,
    averageSolveSeconds:
      solveTimes.length > 0
        ? Math.round(solveTimes.reduce((a, b) => a + b, 0) / solveTimes.length)
        : null,
    fastestSolveSeconds:
      solveTimes.length > 0 ? Math.min(...solveTimes) : null,
    totalOvertimeCount,
  };
}

export function formatDurationCompact(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return `${hours}g ${mins}p`;
  }
  if (mins > 0) {
    return `${mins}p ${secs}s`;
  }
  return `${secs}s`;
}
