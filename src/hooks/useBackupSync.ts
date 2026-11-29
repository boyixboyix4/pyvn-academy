import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyBackupPayload,
  buildBackupPayload,
  clearLinkedFileHandle,
  createSecretBackupGist,
  getGitHubPat,
  GistSyncError,
  loadBackupPublicSettings,
  loadLinkedFileHandle,
  parseAndValidateBackupJson,
  pickBackupSaveFile,
  pullBackupFromGist,
  pushBackupToGist,
  queryHandlePermission,
  requestHandlePermission,
  requestPersistentStorage,
  saveBackupPublicSettings,
  saveLinkedFileHandle,
  setGitHubPat,
  supportsFileSystemAccess,
  triggerBackupJsonDownload,
  writeBackupToHandle,
  type BackupPublicSettings,
  type FileSystemFileHandleLike,
  type RestoreMode,
  type RestoreSummary,
} from '../utils/backupManager';
import {
  loadAllLessonProgress,
  PROGRESS_UPDATED_EVENT,
} from '../utils/progressStore';
import { PRACTICE_UPDATED_EVENT } from '../utils/practiceStore';
import { STUDY_DATA_UPDATED_EVENT } from '../utils/studyDataStore';

export type LocalFileLinkState = 'unlinked' | 'granted' | 'needs-permission';

const PENDING_GIST_STORAGE_KEY = 'pyvn-academy-pending-gist-sync';

function readPersistedPendingGist(): boolean {
  try {
    return window.localStorage.getItem(PENDING_GIST_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writePersistedPendingGist(pending: boolean): void {
  try {
    if (pending) {
      window.localStorage.setItem(PENDING_GIST_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(PENDING_GIST_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function formatClockHHMM(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function getPassedLessonIds(): Set<string> {
  const all = loadAllLessonProgress();
  const ids = new Set<string>();
  for (const [id, prog] of Object.entries(all)) {
    if (prog.codingPassed) ids.add(id);
  }
  return ids;
}

export function useBackupSync() {
  const [settings, setSettings] = useState<BackupPublicSettings>(() =>
    loadBackupPublicSettings(),
  );
  const [githubPat, setGithubPatState] = useState<string>(() => getGitHubPat());
  const [linkedHandle, setLinkedHandle] =
    useState<FileSystemFileHandleLike | null>(null);
  const [localFileState, setLocalFileState] =
    useState<LocalFileLinkState>('unlinked');
  const [lastLocalSaveTime, setLastLocalSaveTime] = useState<string | null>(
    null,
  );
  const [lastGistSyncTime, setLastGistSyncTime] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
  );
  const [isSyncingGist, setIsSyncingGist] = useState<boolean>(false);
  const [pendingGistSync, setPendingGistSyncState] = useState<boolean>(() =>
    readPersistedPendingGist(),
  );
  const [syncErrorVi, setSyncErrorVi] = useState<string | null>(null);
  const [statusNoticeVi, setStatusNoticeVi] = useState<string | null>(null);
  const [passedSinceMilestone, setPassedSinceMilestone] = useState<number>(0);

  const setPendingGistSync = useCallback((pending: boolean) => {
    writePersistedPendingGist(pending);
    setPendingGistSyncState(pending);
  }, []);

  const knownPassedRef = useRef<Set<string>>(getPassedLessonIds());
  const localDebounceRef = useRef<number | null>(null);
  const gistDebounceRef = useRef<number | null>(null);
  const fsSupported = supportsFileSystemAccess();

  const updateSettings = useCallback(
    (updater: (prev: BackupPublicSettings) => BackupPublicSettings) => {
      setSettings((prev) => {
        const next = updater(prev);
        saveBackupPublicSettings(next);
        return next;
      });
    },
    [],
  );

  const updateGitHubPat = useCallback((token: string) => {
    setGitHubPat(token);
    setGithubPatState(token.trim());
    setSyncErrorVi(null);
  }, []);

  // Silent persistent storage request + restore saved FileSystemFileHandle on mount
  useEffect(() => {
    void requestPersistentStorage();

    let cancelled = false;
    void loadLinkedFileHandle().then(async (handle) => {
      if (cancelled || !handle) return;
      setLinkedHandle(handle);
      const perm = await queryHandlePermission(handle);
      if (cancelled) return;
      setLocalFileState(perm === 'granted' ? 'granted' : 'needs-permission');
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const performLocalFileWrite = useCallback(
    async (handle: FileSystemFileHandleLike): Promise<boolean> => {
      try {
        const payload = await buildBackupPayload();
        await writeBackupToHandle(handle, payload);
        setLastLocalSaveTime(formatClockHHMM());
        setSyncErrorVi(null);
        return true;
      } catch {
        const perm = await queryHandlePermission(handle);
        if (perm !== 'granted') {
          setLocalFileState('needs-permission');
        }
        return false;
      }
    },
    [],
  );

  const performGistPush = useCallback(
    async (overrideGistId?: string): Promise<boolean> => {
      const targetId = (overrideGistId ?? settings.gistId).trim();
      if (!githubPat || !targetId) return false;
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setPendingGistSync(true);
        setSyncErrorVi(
          'Đang ngoại tuyến — đã tạm hoãn GitHub Gist Sync và sẽ tự đồng bộ bù khi có mạng trở lại.',
        );
        return false;
      }

      setIsSyncingGist(true);
      setSyncErrorVi(null);
      try {
        const payload = await buildBackupPayload();
        await pushBackupToGist(githubPat, targetId, payload);
        setLastGistSyncTime(formatClockHHMM());
        setPendingGistSync(false);
        return true;
      } catch (err) {
        if (err instanceof GistSyncError && err.code === 'offline') {
          setPendingGistSync(true);
        }
        setSyncErrorVi(
          err instanceof Error
            ? err.message
            : 'Không thể đẩy sao lưu lên GitHub Gist.',
        );
        return false;
      } finally {
        setIsSyncingGist(false);
      }
    },
    [githubPat, setPendingGistSync, settings.gistId],
  );

  // Track online/offline state & auto-retry pending Gist sync when browser comes back online
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (pendingGistSync) {
        void performGistPush().then((ok) => {
          if (ok) {
            setStatusNoticeVi(
              'Đã có mạng trở lại — tự động đồng bộ bù lên GitHub Gist thành công.',
            );
          }
        });
      }
    };
    const handleOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [pendingGistSync, performGistPush]);

  // Listen to progress updates for debounced Layer 1 (2000ms), Milestone download, & Layer 2 (3000ms)
  useEffect(() => {
    const handleProgressUpdated = () => {
      const currentPassed = getPassedLessonIds();
      let newlyPassedCount = 0;
      for (const id of currentPassed) {
        if (!knownPassedRef.current.has(id)) {
          newlyPassedCount += 1;
        }
      }
      knownPassedRef.current = currentPassed;

      // Milestone auto-download backup (runs synchronously inside event turn for mobile/Safari safety)
      if (newlyPassedCount > 0 && settings.milestoneAutoDownloadEnabled) {
        setPassedSinceMilestone((prev) => {
          const next = prev + newlyPassedCount;
          if (next >= settings.milestoneInterval) {
            void buildBackupPayload().then((payload) => {
              triggerBackupJsonDownload(payload);
              setStatusNoticeVi(
                `Đã tự tải bản sao lưu mốc ${settings.milestoneInterval} bài Pass.`,
              );
            });
            return 0;
          }
          return next;
        });
      }

      // Layer 1: 2000ms debounced local linked file auto-save
      if (linkedHandle && localFileState === 'granted') {
        if (localDebounceRef.current !== null) {
          window.clearTimeout(localDebounceRef.current);
        }
        localDebounceRef.current = window.setTimeout(() => {
          void performLocalFileWrite(linkedHandle);
        }, 2000);
      }

      // Layer 2: 3000ms debounced GitHub Secret Gist auto-sync on lesson pass
      if (
        newlyPassedCount > 0 &&
        settings.gistAutoSyncEnabled &&
        githubPat &&
        settings.gistId.trim()
      ) {
        if (gistDebounceRef.current !== null) {
          window.clearTimeout(gistDebounceRef.current);
        }
        gistDebounceRef.current = window.setTimeout(() => {
          void performGistPush();
        }, 3000);
      }
    };

    const scheduleStudyDataLocalWrite = () => {
      if (linkedHandle && localFileState === 'granted') {
        if (localDebounceRef.current !== null) {
          window.clearTimeout(localDebounceRef.current);
        }
        localDebounceRef.current = window.setTimeout(() => {
          void performLocalFileWrite(linkedHandle);
        }, 2000);
      }
    };

    window.addEventListener(PROGRESS_UPDATED_EVENT, handleProgressUpdated);
    window.addEventListener(
      STUDY_DATA_UPDATED_EVENT,
      scheduleStudyDataLocalWrite,
    );
    window.addEventListener(
      PRACTICE_UPDATED_EVENT,
      scheduleStudyDataLocalWrite,
    );
    return () => {
      window.removeEventListener(PROGRESS_UPDATED_EVENT, handleProgressUpdated);
      window.removeEventListener(
        STUDY_DATA_UPDATED_EVENT,
        scheduleStudyDataLocalWrite,
      );
      window.removeEventListener(
        PRACTICE_UPDATED_EVENT,
        scheduleStudyDataLocalWrite,
      );
    };
  }, [
    githubPat,
    linkedHandle,
    localFileState,
    performGistPush,
    performLocalFileWrite,
    settings.gistAutoSyncEnabled,
    settings.gistId,
    settings.milestoneAutoDownloadEnabled,
    settings.milestoneInterval,
  ]);

  const exportManualJson = useCallback(async () => {
    const payload = await buildBackupPayload();
    triggerBackupJsonDownload(payload);
    setStatusNoticeVi(
      `Đã xuất tệp sao lưu (${Object.keys(payload.progress).length} bài có dữ liệu).`,
    );
  }, []);

  const importManualJson = useCallback(
    async (rawText: string, mode: RestoreMode): Promise<RestoreSummary> => {
      const parsed = parseAndValidateBackupJson(rawText);
      if (!parsed.ok) {
        throw new Error(parsed.errorVi);
      }
      const summary = await applyBackupPayload(parsed.payload, mode);
      knownPassedRef.current = getPassedLessonIds();
      setStatusNoticeVi(
        mode === 'overwrite'
          ? `Đã khôi phục nguyên trạng ${summary.totalLessonsAfter} bài học từ bản sao lưu.`
          : `Đã gộp thông minh ${summary.importedLessonsCount} bài (+${summary.newlyPassedCount} bài đạt mới).`,
      );
      return summary;
    },
    [],
  );

  const linkLocalFile = useCallback(async () => {
    try {
      const handle = await pickBackupSaveFile();
      if (!handle) return;
      await saveLinkedFileHandle(handle);
      setLinkedHandle(handle);
      setLocalFileState('granted');
      await performLocalFileWrite(handle);
      setStatusNoticeVi(`Đã liên kết tự lưu vào tệp "${handle.name}".`);
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      setSyncErrorVi('Không thể liên kết tệp sao lưu trên máy.');
    }
  }, [performLocalFileWrite]);

  const regrantLocalFilePermission = useCallback(async () => {
    if (!linkedHandle) return;
    const granted = await requestHandlePermission(linkedHandle);
    if (granted) {
      setLocalFileState('granted');
      await performLocalFileWrite(linkedHandle);
      setStatusNoticeVi(`Đã cấp lại quyền tự lưu cho "${linkedHandle.name}".`);
    } else {
      setSyncErrorVi('Trình duyệt chưa được cấp quyền ghi tệp.');
    }
  }, [linkedHandle, performLocalFileWrite]);

  const unlinkLocalFile = useCallback(async () => {
    await clearLinkedFileHandle();
    setLinkedHandle(null);
    setLocalFileState('unlinked');
    setLastLocalSaveTime(null);
    setStatusNoticeVi('Đã hủy liên kết tệp tự lưu trên máy.');
  }, []);

  const createNewSecretGist = useCallback(async () => {
    if (!githubPat) {
      setSyncErrorVi('Vui lòng nhập GitHub PAT trước khi tạo Secret Gist.');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncErrorVi(
        'Đang ngoại tuyến (Offline) — không thể tạo Secret Gist mới khi chưa có mạng.',
      );
      return;
    }
    setIsSyncingGist(true);
    setSyncErrorVi(null);
    try {
      const payload = await buildBackupPayload();
      const { gistId } = await createSecretBackupGist(githubPat, payload);
      updateSettings((prev) => ({
        ...prev,
        gistId,
        gistAutoSyncEnabled: true,
      }));
      setLastGistSyncTime(formatClockHHMM());
      setPendingGistSync(false);
      setStatusNoticeVi(`Đã tạo Secret Gist mới (${gistId}) và bật tự đồng bộ.`);
    } catch (err) {
      setSyncErrorVi(
        err instanceof Error ? err.message : 'Không thể tạo Secret Gist.',
      );
    } finally {
      setIsSyncingGist(false);
    }
  }, [githubPat, setPendingGistSync, updateSettings]);

  const pullAndMergeFromGist = useCallback(async () => {
    const cleanId = settings.gistId.trim();
    if (!cleanId) {
      setSyncErrorVi('Vui lòng nhập Gist ID để kéo dữ liệu về.');
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setSyncErrorVi(
        'Đang ngoại tuyến (Offline) — không thể tải dữ liệu từ GitHub Gist lúc này.',
      );
      return;
    }
    setIsSyncingGist(true);
    setSyncErrorVi(null);
    try {
      const payload = await pullBackupFromGist(githubPat, cleanId);
      const summary = await applyBackupPayload(payload, 'merge');
      knownPassedRef.current = getPassedLessonIds();
      setLastGistSyncTime(formatClockHHMM());
      setStatusNoticeVi(
        `Đã kéo từ Gist và gộp thông minh ${summary.importedLessonsCount} bài (+${summary.newlyPassedCount} bài đạt mới).`,
      );
    } catch (err) {
      setSyncErrorVi(
        err instanceof Error
          ? err.message
          : 'Không thể tải bản sao lưu từ GitHub Gist.',
      );
    } finally {
      setIsSyncingGist(false);
    }
  }, [githubPat, settings.gistId]);

  return {
    fsSupported,
    isOnline,
    settings,
    updateSettings,
    githubPat,
    updateGitHubPat,
    linkedFileName: linkedHandle?.name ?? null,
    localFileState,
    lastLocalSaveTime,
    lastGistSyncTime,
    isSyncingGist,
    pendingGistSync,
    syncErrorVi,
    statusNoticeVi,
    passedSinceMilestone,
    exportManualJson,
    importManualJson,
    linkLocalFile,
    regrantLocalFilePermission,
    unlinkLocalFile,
    createNewSecretGist,
    pushGistNow: () => performGistPush(),
    pullAndMergeFromGist,
  };
}

export type BackupSyncController = ReturnType<typeof useBackupSync>;
