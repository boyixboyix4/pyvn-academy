import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { BackupSyncModal } from './components/BackupSyncModal';
import { GuideHub } from './components/GuideHub';
import { Playground } from './components/Playground';
import { ProgressDashboard } from './components/ProgressDashboard';
import { ShortcutsModal } from './components/ShortcutsModal';
import { CommandPalette } from './components/colab/CommandPalette';
import { LeftIconRail } from './components/colab/LeftIconRail';
import { OutlineDrawer } from './components/colab/OutlineDrawer';
import { ScratchpadDrawer } from './components/colab/ScratchpadDrawer';
import { TopBar, type AppView } from './components/colab/TopBar';
import { LessonNotesDrawer } from './components/lesson/LessonNotesDrawer';
import { LessonWorkspace } from './components/lesson/LessonWorkspace';
const LazyEvolutionWorkspace = lazy(() =>
  import('./components/evolution/EvolutionWorkspace').then((mod) => ({
    default: mod.EvolutionWorkspace,
  })),
);
const LazyPracticeView = lazy(() =>
  import('./components/practice/PracticeView').then((mod) => ({
    default: mod.PracticeView,
  })),
);
import type { NavigationLockState } from './components/timers/ExerciseTimebox';
import { FocusSessionTimer } from './components/timers/FocusSessionTimer';
import {
  matchGlobalShortcut,
  type AppActionId,
  type LessonShortcutAction,
} from './config/shortcuts';
import {
  ALL_LESSON_METAS,
  CURRICULUM_META_MODULES,
} from './content/catalog';
import {
  getCachedLesson,
  loadLessonById,
  preloadModuleByLessonId,
} from './content/loader';
import { useBackupSync } from './hooks/useBackupSync';
import { useFocusTimer } from './hooks/useFocusTimer';
import { usePracticeState } from './hooks/usePracticeState';
import { usePwaInstall } from './hooks/usePwaInstall';
import { useTheme } from './hooks/useTheme';
import { useWorkspacePrefs } from './hooks/useWorkspacePrefs';
import type { LessonSpec } from './types/lesson';
import {
  loadAllLessonNotes,
  STUDY_DATA_UPDATED_EVENT,
  type LessonNoteEntry,
} from './utils/studyDataStore';

export function App() {
  const [view, setView] = useState<AppView>('lesson');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    ALL_LESSON_METAS[0]?.id ?? '',
  );
  const [loadedLesson, setLoadedLesson] = useState<LessonSpec | null>(() =>
    getCachedLesson(ALL_LESSON_METAS[0]?.id ?? ''),
  );
  const [lessonLoadError, setLessonLoadError] = useState<string | null>(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [backupModalOpen, setBackupModalOpen] = useState(false);
  const [lessonActionSignal, setLessonActionSignal] = useState<{
    type: LessonShortcutAction;
    nonce: number;
  } | null>(null);
  const [dashboardTab, setDashboardTab] = useState<'overview' | 'notes'>(
    'overview',
  );
  const [notesMap, setNotesMap] = useState<Record<string, LessonNoteEntry>>(() =>
    loadAllLessonNotes(),
  );
  const [navigationLock, setNavigationLock] = useState<NavigationLockState>({
    locked: false,
    remainingSeconds: 0,
    remainingLabel: '00:00',
    lessonId: '',
  });
  const [navLockToast, setNavLockToast] = useState<string | null>(null);
  const navLockToastTimerRef = useRef<number | null>(null);

  const { theme, toggleTheme } = useTheme();
  const backup = useBackupSync();
  const focusTimer = useFocusTimer();
  const practice = usePracticeState();
  const pwa = usePwaInstall();
  const {
    layoutMode,
    splitRatio,
    editorHeightPx,
    focusMode,
    activeDrawer,
    toggleLayoutMode,
    suggestLayoutForTier,
    setSplitRatio,
    setEditorHeightPx,
    toggleFocusMode,
    toggleDrawer,
    closeDrawer,
  } = useWorkspacePrefs();

  useEffect(() => {
    const refreshNotes = () => setNotesMap(loadAllLessonNotes());
    window.addEventListener(STUDY_DATA_UPDATED_EVENT, refreshNotes);
    window.addEventListener('storage', refreshNotes);
    return () => {
      window.removeEventListener(STUDY_DATA_UPDATED_EVENT, refreshNotes);
      window.removeEventListener('storage', refreshNotes);
    };
  }, []);

  const activeIndex = Math.max(
    0,
    ALL_LESSON_METAS.findIndex((lesson) => lesson.id === selectedLessonId),
  );
  const activeLessonMeta =
    ALL_LESSON_METAS[activeIndex] ?? ALL_LESSON_METAS[0] ?? null;
  const activeModuleMeta =
    CURRICULUM_META_MODULES.find((m) => m.id === activeLessonMeta?.moduleId) ??
    CURRICULUM_META_MODULES[0];

  const prevLessonMeta = activeIndex > 0 ? ALL_LESSON_METAS[activeIndex - 1] : null;
  const nextLessonMeta =
    activeIndex < ALL_LESSON_METAS.length - 1
      ? ALL_LESSON_METAS[activeIndex + 1]
      : null;

  const isCrossOriginIsolated =
    typeof window !== 'undefined' && window.crossOriginIsolated === true;

  // Lazy-load the active lesson's module chunk
  useEffect(() => {
    const targetId = activeLessonMeta?.id;
    if (!targetId) return;

    const cached = getCachedLesson(targetId);
    if (cached) {
      setLoadedLesson(cached);
      setLessonLoadError(null);
      if (nextLessonMeta) preloadModuleByLessonId(nextLessonMeta.id);
      return;
    }

    let cancelled = false;
    setLessonLoadError(null);

    void loadLessonById(targetId)
      .then((spec) => {
        if (cancelled) return;
        setLoadedLesson(spec);
        if (nextLessonMeta) preloadModuleByLessonId(nextLessonMeta.id);
      })
      .catch((err) => {
        if (cancelled) return;
        setLessonLoadError(
          err instanceof Error
            ? err.message
            : 'Không thể tải nội dung bài học.',
        );
      });

    return () => {
      cancelled = true;
    };
  }, [activeLessonMeta?.id, nextLessonMeta]);

  const handleNavigationLockChange = useCallback(
    (nextState: NavigationLockState) => {
      setNavigationLock(nextState);
      if (!nextState.locked) {
        setNavLockToast(null);
      }
    },
    [],
  );

  const showNavigationLockedToast = useCallback(() => {
    const remaining = navigationLock.remainingLabel || '00:00';
    setNavLockToast(
      `Đang khóa chuyển bài! Hãy sửa đúng 100% hoặc chờ hết giờ (còn ${remaining}) để chuyển sang bài khác.`,
    );
    if (navLockToastTimerRef.current !== null) {
      window.clearTimeout(navLockToastTimerRef.current);
    }
    navLockToastTimerRef.current = window.setTimeout(() => {
      setNavLockToast(null);
      navLockToastTimerRef.current = null;
    }, 4500);
  }, [navigationLock.remainingLabel]);

  const handleSelectLesson = useCallback(
    (lessonId: string) => {
      if (navigationLock.locked && lessonId !== selectedLessonId) {
        showNavigationLockedToast();
        return;
      }
      setSelectedLessonId(lessonId);
      setView('lesson');
    },
    [navigationLock.locked, selectedLessonId, showNavigationLockedToast],
  );

  const handleSelectView = useCallback(
    (nextView: AppView, nextDashboardTab?: 'overview' | 'notes') => {
      if (navigationLock.locked && nextView !== 'lesson') {
        showNavigationLockedToast();
        return;
      }
      if (nextView === 'dashboard') {
        setDashboardTab(nextDashboardTab ?? 'overview');
      }
      setView(nextView);
    },
    [navigationLock.locked, showNavigationLockedToast],
  );

  const triggerLessonAction = useCallback((type: LessonShortcutAction) => {
    setView('lesson');
    setLessonActionSignal((prev) => ({
      type,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  }, []);

  const executeAppAction = useCallback(
    (actionId: AppActionId, origin?: { x: number; y: number }) => {
      switch (actionId) {
        case 'commandPalette':
          setShortcutsModalOpen(false);
          setBackupModalOpen(false);
          setCommandPaletteOpen((prev) => !prev);
          break;
        case 'toggleShortcutsModal':
          setCommandPaletteOpen(false);
          setBackupModalOpen(false);
          setShortcutsModalOpen((prev) => !prev);
          break;
        case 'openBackupModal':
          setCommandPaletteOpen(false);
          setShortcutsModalOpen(false);
          setBackupModalOpen((prev) => !prev);
          break;
        case 'toggleTheme':
          toggleTheme(origin);
          break;
        case 'toggleLayout':
          setView('lesson');
          toggleLayoutMode();
          break;
        case 'toggleFocus':
          setView('lesson');
          toggleFocusMode();
          break;
        case 'toggleOutline':
          toggleDrawer('outline');
          break;
        case 'toggleFiles':
          setView('lesson');
          toggleDrawer('files');
          break;
        case 'toggleScratchpad':
          toggleDrawer('scratchpad');
          break;
        case 'toggleNotes':
          toggleDrawer('notes');
          break;
        case 'toggleFocusTimer':
          focusTimer.toggleRunning();
          break;
        case 'openLesson':
          setView('lesson');
          break;
        case 'openDashboard':
          handleSelectView('dashboard', 'overview');
          break;
        case 'openPlayground':
          handleSelectView('playground');
          break;
        case 'run':
        case 'grade':
        case 'openVariables':
        case 'openCodeDiff':
        case 'toggleExerciseTimer':
          triggerLessonAction(actionId);
          break;
      }
    },
    [
      focusTimer,
      handleSelectView,
      toggleDrawer,
      toggleFocusMode,
      toggleLayoutMode,
      toggleTheme,
      triggerLessonAction,
    ],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === 'Escape' &&
        focusMode &&
        !commandPaletteOpen &&
        !shortcutsModalOpen &&
        !backupModalOpen &&
        activeDrawer === null &&
        !document.querySelector('[role="dialog"]')
      ) {
        event.preventDefault();
        toggleFocusMode();
        return;
      }

      const action = matchGlobalShortcut(event);
      if (!action) return;
      event.preventDefault();
      executeAppAction(action);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    activeDrawer,
    backupModalOpen,
    commandPaletteOpen,
    executeAppAction,
    focusMode,
    shortcutsModalOpen,
    toggleFocusMode,
  ]);

  const activeLessonReady =
    loadedLesson !== null && loadedLesson.id === activeLessonMeta?.id;
  const hasCurrentLessonNote = Boolean(
    activeLessonMeta && notesMap[activeLessonMeta.id],
  );
  const isFullViewportSplitFocus =
    focusMode && view === 'lesson' && layoutMode === 'split';

  return (
    <div
      className={`flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] ${
        isFullViewportSplitFocus
          ? 'h-screen w-screen overflow-hidden'
          : 'min-h-screen overflow-x-clip'
      }`}
    >
      {!focusMode && (
        <TopBar
          view={view}
          onSelectView={(nextView) => handleSelectView(nextView)}
          activeLessonMeta={activeLessonMeta}
          activeModuleTitle={activeModuleMeta?.titleVi ?? 'M1'}
          activeIndex={activeIndex}
          totalLessons={ALL_LESSON_METAS.length}
          hasPrev={Boolean(prevLessonMeta)}
          hasNext={Boolean(nextLessonMeta)}
          onPrevLesson={() =>
            prevLessonMeta && handleSelectLesson(prevLessonMeta.id)
          }
          onNextLesson={() =>
            nextLessonMeta && handleSelectLesson(nextLessonMeta.id)
          }
          onOpenOutline={() => toggleDrawer('outline')}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          onOpenBackupModal={() => setBackupModalOpen(true)}
          backup={backup}
          focusTimer={focusTimer}
          canInstallPwa={pwa.canInstall}
          onInstallPwa={() => void pwa.promptInstall()}
          theme={theme}
          onToggleTheme={toggleTheme}
          isCrossOriginIsolated={isCrossOriginIsolated}
          navigationLocked={navigationLock.locked}
          navigationLockLabel={navigationLock.remainingLabel}
          practiceDueCount={practice.dueCount}
        />
      )}

      {navLockToast && (
        <div
          data-testid="nav-lock-toast"
          role="alert"
          className={`fixed left-1/2 z-50 w-[min(92vw,520px)] -translate-x-1/2 rounded-xl border border-[var(--accent-amber)]/65 bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-medium text-[var(--text-primary)] shadow-2xl backdrop-blur ${
            focusMode ? 'top-3' : 'top-14'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="leading-relaxed text-[var(--accent-amber)]">
              🔒 {navLockToast}
            </span>
            <button
              type="button"
              aria-label="Đóng thông báo khóa chuyển bài"
              onClick={() => setNavLockToast(null)}
              className="shrink-0 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {focusMode && (
        <div className="fixed right-3 top-2.5 z-50 flex items-center gap-2 opacity-65 transition-opacity duration-200 hover:opacity-100 focus-within:opacity-100">
          <FocusSessionTimer timer={focusTimer} compact />
          <button
            type="button"
            data-testid="exit-focus-btn"
            onClick={toggleFocusMode}
            className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)]/85 px-3 py-1 text-xs font-medium text-[var(--text-secondary)] shadow-lg backdrop-blur-md transition hover:border-[var(--accent-colab)] hover:text-[var(--text-primary)]"
          >
            Thoát Focus • Esc / Alt+F
          </button>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {!focusMode && (
          <LeftIconRail
            activeDrawer={activeDrawer}
            onToggleDrawer={toggleDrawer}
            onOpenVariables={() => triggerLessonAction('openVariables')}
            hasCurrentLessonNote={hasCurrentLessonNote}
            shortcutsOpen={shortcutsModalOpen}
            onToggleShortcuts={() => setShortcutsModalOpen((prev) => !prev)}
            focusMode={focusMode}
            onToggleFocusMode={toggleFocusMode}
            isLessonView={view === 'lesson'}
          />
        )}

        <main
          className={`min-h-0 min-w-0 flex-1 ${
            focusMode ? '' : 'pb-14 md:pb-0'
          }`}
        >
          {view === 'lesson' && activeLessonMeta ? (
            activeLessonReady && loadedLesson ? (
              <LessonWorkspace
                lesson={loadedLesson}
                theme={theme}
                layoutMode={layoutMode}
                splitRatio={splitRatio}
                editorHeightPx={editorHeightPx}
                focusMode={focusMode}
                onSplitRatioChange={setSplitRatio}
                onEditorHeightChange={setEditorHeightPx}
                onToggleLayout={toggleLayoutMode}
                onSuggestLayoutForTier={suggestLayoutForTier}
                filesDrawerOpen={activeDrawer === 'files'}
                onCloseFilesDrawer={closeDrawer}
                shortcutAction={lessonActionSignal}
                onNavigationLockChange={handleNavigationLockChange}
                onJumpToLesson={handleSelectLesson}
              />
            ) : (
              <div
                data-testid="lesson-loading-skeleton"
                className="mx-auto max-w-4xl space-y-4 px-4 py-6 sm:px-6"
              >
                <div className="space-y-2 border-b border-[var(--border-subtle)] pb-4">
                  <span className="rounded bg-[var(--accent-colab-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-colab)]">
                    {activeLessonMeta.id}
                  </span>
                  <h2 className="text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                    {activeLessonMeta.titleVi}
                  </h2>
                </div>
                {lessonLoadError ? (
                  <p className="rounded-xl border border-[var(--accent-danger)]/45 bg-[var(--accent-danger-soft)] p-4 text-xs text-[var(--text-primary)]">
                    {lessonLoadError}
                  </p>
                ) : (
                  <div className="space-y-3 animate-pulse">
                    <div className="h-24 rounded-xl bg-[var(--bg-surface)]" />
                    <div className="h-44 rounded-xl bg-[var(--bg-surface)]" />
                    <div className="h-64 rounded-xl bg-[var(--bg-surface)]" />
                  </div>
                )}
              </div>
            )
          ) : view === 'dashboard' ? (
            <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
              <ProgressDashboard
                onOpenLesson={handleSelectLesson}
                onOpenBackupModal={() => setBackupModalOpen(true)}
                canInstallPwa={pwa.canInstall}
                onInstallPwa={() => void pwa.promptInstall()}
                activeTab={dashboardTab}
                onTabChange={setDashboardTab}
              />
            </div>
          ) : view === 'practice' ? (
            <Suspense
              fallback={
                <div className="p-6 text-xs text-[var(--text-secondary)]">
                  Đang tải Kho Luyện Đề &amp; Active Recall...
                </div>
              }
            >
              <LazyPracticeView
                theme={theme}
                practice={practice}
                onNavigationLockChange={handleNavigationLockChange}
              />
            </Suspense>
          ) : view === 'evolution' ? (
            <Suspense
              fallback={
                <div className="p-6 text-xs text-[var(--text-secondary)]">
                  Đang tải chế độ Bài toán Tiến hóa...
                </div>
              }
            >
              <LazyEvolutionWorkspace theme={theme} />
            </Suspense>
          ) : view === 'playground' ? (
            <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
              <Playground theme={theme} />
            </div>
          ) : (
            <GuideHub
              onExecuteAction={executeAppAction}
              onOpenLesson={() => setView('lesson')}
              onOpenDashboard={() => handleSelectView('dashboard', 'overview')}
              onOpenPlayground={() => handleSelectView('playground')}
            />
          )}
        </main>
      </div>

      <OutlineDrawer
        isOpen={activeDrawer === 'outline'}
        activeLessonId={activeLessonMeta?.id ?? ''}
        onSelectLesson={handleSelectLesson}
        onClose={closeDrawer}
        navigationLocked={navigationLock.locked}
      />

      <ScratchpadDrawer
        isOpen={activeDrawer === 'scratchpad'}
        theme={theme}
        onClose={closeDrawer}
      />

      <LessonNotesDrawer
        isOpen={activeDrawer === 'notes'}
        lessonId={activeLessonMeta?.id ?? ''}
        lessonTitleVi={activeLessonMeta?.titleVi ?? ''}
        onClose={closeDrawer}
      />

      <ShortcutsModal
        isOpen={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
        onExecuteAction={executeAppAction}
        onOpenFullGuide={() => handleSelectView('guide')}
      />

      <BackupSyncModal
        isOpen={backupModalOpen}
        onClose={() => setBackupModalOpen(false)}
        backup={backup}
      />

      <CommandPalette
        isOpen={commandPaletteOpen}
        theme={theme}
        layoutMode={layoutMode}
        focusMode={focusMode}
        onClose={() => setCommandPaletteOpen(false)}
        onSelectLesson={handleSelectLesson}
        onToggleTheme={() => toggleTheme()}
        onToggleLayout={toggleLayoutMode}
        onToggleFocusMode={toggleFocusMode}
        onOpenScratchpad={() => toggleDrawer('scratchpad')}
        onOpenNotes={() => toggleDrawer('notes')}
        onOpenOutline={() => toggleDrawer('outline')}
        onOpenShortcutsModal={() => setShortcutsModalOpen(true)}
        onOpenBackupModal={() => setBackupModalOpen(true)}
        onOpenNotesHub={() => handleSelectView('dashboard', 'notes')}
        onToggleFocusTimer={() => focusTimer.toggleRunning()}
        onOpenCodeDiff={() => triggerLessonAction('openCodeDiff')}
        onSelectView={(nextView) => handleSelectView(nextView)}
      />
    </div>
  );
}

export default App;
