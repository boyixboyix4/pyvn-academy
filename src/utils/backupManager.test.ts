import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  applyBackupPayload,
  buildBackupPayload,
  createSecretBackupGist,
  getGitHubPat,
  mergeLessonProgressMaps,
  parseAndValidateBackupJson,
  pullBackupFromGist,
  pushBackupToGist,
  serializeBackupPayload,
  setGitHubPat,
} from './backupManager';
import {
  loadAllLessonProgress,
  saveLessonProgress,
  type LessonProgress,
} from './progressStore';
import {
  loadAllLessonNotes,
  loadAllRefactorHistories,
  loadAllTimeStats,
  recordExerciseTimeSession,
  recordFirstPassOrRefactor,
  saveLessonNote,
} from './studyDataStore';

describe('backupManager — Hệ thống sao lưu & đồng bộ đa lớp', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('KHÔNG BAO GIỜ đưa GitHub PAT vào payload JSON xuất ra hoặc gửi lên Gist', async () => {
    const secretToken = 'ghp_SUPER_SECRET_TOKEN_123456';
    setGitHubPat(secretToken);
    expect(getGitHubPat()).toBe(secretToken);

    saveLessonProgress({
      lessonId: 'm01-l01-intro-print',
      predictPassed: true,
      parsonsPassed: true,
      codingPassed: true,
      unlockedHintLevel: 1,
      savedFiles: { 'main.py': 'print("Hello PyVN")' },
      updatedAt: new Date().toISOString(),
    });

    const payload = await buildBackupPayload();
    const jsonText = serializeBackupPayload(payload);

    expect(jsonText).not.toContain(secretToken);
    expect(jsonText).not.toContain('ghp_');
    expect(payload.schemaVersion).toBe(1);
    expect(payload.notesByLesson).toEqual({});
    expect(payload.reviewQueue).toEqual([]);
  });

  it('xác thực Zod chuẩn và từ chối JSON sai cấu trúc', async () => {
    const payload = await buildBackupPayload();
    const valid = parseAndValidateBackupJson(serializeBackupPayload(payload));
    expect(valid.ok).toBe(true);

    const invalidJson = parseAndValidateBackupJson('{broken-json');
    expect(invalidJson.ok).toBe(false);

    const wrongSchema = parseAndValidateBackupJson(
      JSON.stringify({ schemaVersion: 99, progress: {} }),
    );
    expect(wrongSchema.ok).toBe(false);
  });

  it('gộp thông minh (Smart Merge) giữ lại bài Pass ở cả 2 bên và chọn mã nguồn mới hơn', async () => {
    const localMap: Record<string, LessonProgress> = {
      'm01-l01-intro-print': {
        lessonId: 'm01-l01-intro-print',
        predictPassed: true,
        parsonsPassed: false,
        codingPassed: true,
        unlockedHintLevel: 1,
        savedFiles: { 'main.py': 'print("local passed")' },
        updatedAt: '2026-11-28T10:00:00.000Z',
      },
      'm01-l02-variables-types': {
        lessonId: 'm01-l02-variables-types',
        predictPassed: true,
        parsonsPassed: false,
        codingPassed: false,
        unlockedHintLevel: 1,
        savedFiles: { 'main.py': 'x = 1 # cu' },
        updatedAt: '2026-11-28T09:00:00.000Z',
      },
    };

    const incomingMap: Record<string, LessonProgress> = {
      'm01-l02-variables-types': {
        lessonId: 'm01-l02-variables-types',
        predictPassed: true,
        parsonsPassed: true,
        codingPassed: true,
        unlockedHintLevel: 2,
        savedFiles: { 'main.py': 'x = 2 # moi hon & pass' },
        updatedAt: '2026-11-28T12:00:00.000Z',
      },
      'm02-l01-if-elif-else': {
        lessonId: 'm02-l01-if-elif-else',
        predictPassed: true,
        parsonsPassed: true,
        codingPassed: false,
        unlockedHintLevel: 0,
        savedFiles: { 'main.py': 'if True: pass' },
        updatedAt: '2026-11-28T11:00:00.000Z',
      },
    };

    const merged = mergeLessonProgressMaps(localMap, incomingMap);
    expect(merged['m01-l01-intro-print']?.codingPassed).toBe(true);
    expect(merged['m01-l02-variables-types']?.codingPassed).toBe(true);
    expect(merged['m01-l02-variables-types']?.savedFiles['main.py']).toBe(
      'x = 2 # moi hon & pass',
    );
    expect(merged['m02-l01-if-elif-else']?.parsonsPassed).toBe(true);

    // Kiểm tra applyBackupPayload với chế độ overwrite
    saveLessonProgress(localMap['m01-l01-intro-print']!);
    const incomingPayload = await buildBackupPayload();
    incomingPayload.progress = {
      'm02-l01-if-elif-else': incomingMap['m02-l01-if-elif-else']!,
    };

    const summary = await applyBackupPayload(incomingPayload, 'overwrite');
    expect(summary.totalLessonsAfter).toBe(1);
    const afterOverwrite = loadAllLessonProgress();
    expect(afterOverwrite['m01-l01-intro-print']).toBeUndefined();
    expect(afterOverwrite['m02-l01-if-elif-else']).toBeDefined();
  });

  it('đồng bộ GitHub Secret Gist (POST/PATCH/GET) hoạt động đúng và bắt lỗi 401 rõ ràng', async () => {
    const payload = await buildBackupPayload();
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    // 1. Tạo mới Secret Gist
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: 'gist_abc123',
        html_url: 'https://gist.github.com/gist_abc123',
      }),
    });
    const created = await createSecretBackupGist('ghp_valid', payload);
    expect(created.gistId).toBe('gist_abc123');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://api.github.com/gists',
      expect.objectContaining({ method: 'POST' }),
    );

    // 2. PATCH lên Gist
    fetchMock.mockResolvedValueOnce({ ok: true });
    await pushBackupToGist('ghp_valid', 'gist_abc123', payload);
    expect(fetchMock).toHaveBeenLastCalledWith(
      'https://api.github.com/gists/gist_abc123',
      expect.objectContaining({ method: 'PATCH' }),
    );

    // 3. GET từ Gist
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        files: {
          'pyvn-academy-backup.json': {
            content: serializeBackupPayload(payload),
          },
        },
      }),
    });
    const pulled = await pullBackupFromGist('ghp_valid', 'gist_abc123');
    expect(pulled.schemaVersion).toBe(1);

    // 4. Lỗi 401 -> GistSyncError('auth')
    fetchMock.mockResolvedValueOnce({ ok: false, status: 401 });
    await expect(
      pushBackupToGist('ghp_bad', 'gist_abc123', payload),
    ).rejects.toMatchObject({
      code: 'auth',
      status: 401,
    });
  });

  it('xuất và gộp thông minh đầy đủ notesByLesson, timeStatsByLesson và refactorHistoryByLesson', async () => {
    setGitHubPat('ghp_PRIVATE_SHOULD_NOT_EXPORT');
    saveLessonNote('m01-l01-intro-print', {
      contentMd: '### Mẹo\nDùng f-string cho gọn',
      tags: ['#pythonic'],
      selfCheckQuestion: 'Khi nào cần sep=?',
      updatedAt: '2026-11-29T10:00:00.000Z',
    });
    recordExerciseTimeSession('m01-l01-intro-print', {
      elapsedSeconds: 95,
      didPass: true,
      wentOvertime: false,
    });
    recordFirstPassOrRefactor('m01-l01-intro-print', 'print("hi")\n', 1, 0);

    const exported = await buildBackupPayload();
    const rawJson = serializeBackupPayload(exported);
    expect(rawJson).not.toContain('ghp_PRIVATE_SHOULD_NOT_EXPORT');
    expect(exported.notesByLesson['m01-l01-intro-print']).toBeDefined();
    expect(
      exported.timeStatsByLesson['m01-l01-intro-print']?.bestSolveSeconds,
    ).toBe(95);
    expect(
      exported.refactorHistoryByLesson['m01-l01-intro-print']?.firstPass?.sloc,
    ).toBe(1);

    // Clear and re-import via Smart Merge alongside another note
    window.localStorage.clear();
    saveLessonNote('m01-l02-variables-types', {
      contentMd: 'Ghi chú cục bộ bài 2',
      tags: ['#can-on'],
      selfCheckQuestion: '',
      updatedAt: '2026-11-29T09:00:00.000Z',
    });

    const parsed = parseAndValidateBackupJson(rawJson);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    await applyBackupPayload(parsed.payload, 'merge');
    const mergedNotes = loadAllLessonNotes();
    expect(mergedNotes['m01-l01-intro-print']?.tags).toContain('#pythonic');
    expect(mergedNotes['m01-l02-variables-types']?.contentMd).toContain(
      'Ghi chú cục bộ bài 2',
    );
    expect(
      loadAllTimeStats()['m01-l01-intro-print']?.bestSolveSeconds,
    ).toBe(95);
    expect(
      loadAllRefactorHistories()['m01-l01-intro-print']?.firstPass?.sloc,
    ).toBe(1);
  });

  it('bảo toàn fastTracked, bestScore và evolutionProgress khi xuất/nhập Smart Merge', async () => {
    window.localStorage.setItem(
      'pyvn_academy_progress_v1',
      JSON.stringify({
        'm03-l03-format-specifiers': {
          lessonId: 'm03-l03-format-specifiers',
          predictPassed: false,
          parsonsPassed: false,
          codingPassed: false,
          unlockedHintLevel: 0,
          savedFiles: {},
          fastTracked: true,
          updatedAt: '2026-11-29T10:00:00.000Z',
        },
        'm01-l01-intro-print': {
          lessonId: 'm01-l01-intro-print',
          predictPassed: true,
          parsonsPassed: true,
          codingPassed: true,
          unlockedHintLevel: 0,
          savedFiles: { 'main.py': 'print("a")' },
          firstTryCleanPass: true,
          bestScore: 9.5,
          updatedAt: '2026-11-29T10:00:00.000Z',
        },
      }),
    );
    window.localStorage.setItem(
      'pyvn_academy_evolution_v1',
      JSON.stringify({
        passedLevels: {
          'evo-range-sum-lv1': {
            passed: true,
            bestRuntimeMs: 14,
            passedAt: '2026-11-29T10:00:00.000Z',
          },
        },
        savedCodeByChain: { 'evo-range-sum': 'print(18)' },
        activeLevelByChain: { 'evo-range-sum': 1 },
      }),
    );

    const exported = await buildBackupPayload();
    const rawJson = serializeBackupPayload(exported);
    window.localStorage.clear();

    const parsed = parseAndValidateBackupJson(rawJson);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;

    await applyBackupPayload(parsed.payload, 'merge');
    const restoredProgress = JSON.parse(
      window.localStorage.getItem('pyvn_academy_progress_v1') ?? '{}',
    ) as Record<string, { fastTracked?: boolean; bestScore?: number }>;
    expect(restoredProgress['m03-l03-format-specifiers']?.fastTracked).toBe(true);
    expect(restoredProgress['m01-l01-intro-print']?.bestScore).toBe(9.5);

    const restoredEvo = JSON.parse(
      window.localStorage.getItem('pyvn_academy_evolution_v1') ?? '{}',
    ) as { passedLevels?: Record<string, { bestRuntimeMs?: number }> };
    expect(restoredEvo.passedLevels?.['evo-range-sum-lv1']?.bestRuntimeMs).toBe(14);
  });
});
