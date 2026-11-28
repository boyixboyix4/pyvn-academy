import { useCallback, useEffect, useState } from 'react';
import { GuideHub } from './components/GuideHub';
import { Playground } from './components/Playground';
import { ProgressDashboard } from './components/ProgressDashboard';
import { ShortcutsModal } from './components/ShortcutsModal';
import { CommandPalette } from './components/colab/CommandPalette';
import { LeftIconRail } from './components/colab/LeftIconRail';
import { OutlineDrawer } from './components/colab/OutlineDrawer';
import { ScratchpadDrawer } from './components/colab/ScratchpadDrawer';
import { TopBar, type AppView } from './components/colab/TopBar';
import { LessonWorkspace } from './components/lesson/LessonWorkspace';
import {
  matchGlobalShortcut,
  type LessonShortcutAction,
  type ShortcutActionId,
} from './config/shortcuts';
import { ALL_LESSONS, CURRICULUM_MODULES } from './content';
import { useTheme } from './hooks/useTheme';
import { useWorkspacePrefs } from './hooks/useWorkspacePrefs';

export function App() {
  const [view, setView] = useState<AppView>('lesson');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    ALL_LESSONS[0]?.id ?? '',
  );
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [shortcutsModalOpen, setShortcutsModalOpen] = useState(false);
  const [lessonActionSignal, setLessonActionSignal] = useState<{
    type: LessonShortcutAction;
    nonce: number;
  } | null>(null);

  const { theme, toggleTheme } = useTheme();
  const {
    layoutMode,
    splitRatio,
    focusMode,
    activeDrawer,
    toggleLayoutMode,
    suggestLayoutForTier,
    setSplitRatio,
    toggleFocusMode,
    toggleDrawer,
    closeDrawer,
  } = useWorkspacePrefs();

  const activeIndex = Math.max(
    0,
    ALL_LESSONS.findIndex((lesson) => lesson.id === selectedLessonId),
  );
  const activeLesson = ALL_LESSONS[activeIndex] ?? ALL_LESSONS[0] ?? null;
  const activeModule =
    CURRICULUM_MODULES.find((m) => m.id === activeLesson?.moduleId) ??
    CURRICULUM_MODULES[0];

  const prevLesson = activeIndex > 0 ? ALL_LESSONS[activeIndex - 1] : null;
  const nextLesson =
    activeIndex < ALL_LESSONS.length - 1 ? ALL_LESSONS[activeIndex + 1] : null;

  const isCrossOriginIsolated =
    typeof window !== 'undefined' && window.crossOriginIsolated === true;

  const handleSelectLesson = useCallback((lessonId: string) => {
    setSelectedLessonId(lessonId);
    setView('lesson');
  }, []);

  const triggerLessonAction = useCallback((type: LessonShortcutAction) => {
    setView('lesson');
    setLessonActionSignal((prev) => ({
      type,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  }, []);

  const dispatchShortcutAction = useCallback(
    (actionId: ShortcutActionId) => {
      switch (actionId) {
        case 'commandPalette':
          setShortcutsModalOpen(false);
          setCommandPaletteOpen((prev) => !prev);
          break;
        case 'toggleShortcutsModal':
          setCommandPaletteOpen(false);
          setShortcutsModalOpen((prev) => !prev);
          break;
        case 'toggleTheme':
          toggleTheme();
          break;
        case 'toggleLayout':
          toggleLayoutMode();
          break;
        case 'toggleFocus':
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
        case 'openGuide':
          setShortcutsModalOpen(false);
          setCommandPaletteOpen(false);
          setView('guide');
          break;
        case 'prevLesson':
          if (prevLesson) {
            handleSelectLesson(prevLesson.id);
          }
          break;
        case 'nextLesson':
          if (nextLesson) {
            handleSelectLesson(nextLesson.id);
          }
          break;
        case 'run':
        case 'grade':
        case 'trace':
        case 'stop':
        case 'clearTerminal':
        case 'resetFiles':
        case 'tierConcept':
        case 'tierParsons':
        case 'tierChallenge':
        case 'openVariables':
          triggerLessonAction(actionId);
          break;
        case 'editorBuiltIn':
          break;
      }
    },
    [
      handleSelectLesson,
      nextLesson,
      prevLesson,
      toggleDrawer,
      toggleFocusMode,
      toggleLayoutMode,
      toggleTheme,
      triggerLessonAction,
    ],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const action = matchGlobalShortcut(event);
      if (!action) return;
      event.preventDefault();
      dispatchShortcutAction(action);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dispatchShortcutAction]);

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {!focusMode && (
        <TopBar
          view={view}
          onSelectView={setView}
          activeLesson={activeLesson}
          activeModuleTitle={activeModule?.titleVi ?? 'M1'}
          activeIndex={activeIndex}
          totalLessons={ALL_LESSONS.length}
          hasPrev={Boolean(prevLesson)}
          hasNext={Boolean(nextLesson)}
          onPrevLesson={() =>
            prevLesson && handleSelectLesson(prevLesson.id)
          }
          onNextLesson={() =>
            nextLesson && handleSelectLesson(nextLesson.id)
          }
          onOpenOutline={() => toggleDrawer('outline')}
          onOpenCommandPalette={() => setCommandPaletteOpen(true)}
          theme={theme}
          onToggleTheme={toggleTheme}
          isCrossOriginIsolated={isCrossOriginIsolated}
        />
      )}

      {focusMode && (
        <button
          type="button"
          data-testid="exit-focus-btn"
          onClick={toggleFocusMode}
          className="fixed right-3 top-3 z-50 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)]/95 px-3 py-1 text-xs font-medium text-[var(--text-secondary)] shadow-lg backdrop-blur transition hover:text-[var(--text-primary)]"
        >
          Thoát tập trung (Alt+F)
        </button>
      )}

      <div className="flex min-h-0 flex-1">
        {!focusMode && (
          <LeftIconRail
            activeDrawer={activeDrawer}
            onToggleDrawer={toggleDrawer}
            onOpenVariables={() => triggerLessonAction('openVariables')}
            shortcutsOpen={shortcutsModalOpen}
            onToggleShortcuts={() => setShortcutsModalOpen((prev) => !prev)}
            focusMode={focusMode}
            onToggleFocusMode={toggleFocusMode}
            isLessonView={view === 'lesson'}
          />
        )}

        <main
          className={`min-w-0 flex-1 ${
            focusMode ? 'pb-6' : 'pb-14 md:pb-0'
          }`}
        >
          {view === 'lesson' && activeLesson ? (
            <LessonWorkspace
              lesson={activeLesson}
              theme={theme}
              layoutMode={layoutMode}
              splitRatio={splitRatio}
              focusMode={focusMode}
              onSplitRatioChange={setSplitRatio}
              onToggleLayout={toggleLayoutMode}
              onSuggestLayoutForTier={suggestLayoutForTier}
              filesDrawerOpen={activeDrawer === 'files'}
              onCloseFilesDrawer={closeDrawer}
              shortcutAction={lessonActionSignal}
            />
          ) : view === 'dashboard' ? (
            <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
              <ProgressDashboard onOpenLesson={handleSelectLesson} />
            </div>
          ) : view === 'playground' ? (
            <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
              <Playground theme={theme} />
            </div>
          ) : (
            <GuideHub
              onRunAction={dispatchShortcutAction}
              onOpenLesson={() => setView('lesson')}
              onOpenDashboard={() => setView('dashboard')}
              onOpenPlayground={() => setView('playground')}
            />
          )}
        </main>
      </div>

      <OutlineDrawer
        isOpen={activeDrawer === 'outline'}
        activeLessonId={activeLesson?.id ?? ''}
        onSelectLesson={handleSelectLesson}
        onClose={closeDrawer}
      />

      <ScratchpadDrawer
        isOpen={activeDrawer === 'scratchpad'}
        theme={theme}
        onClose={closeDrawer}
      />

      <ShortcutsModal
        isOpen={shortcutsModalOpen}
        onClose={() => setShortcutsModalOpen(false)}
        onOpenFullGuide={() => setView('guide')}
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
        onOpenOutline={() => toggleDrawer('outline')}
        onOpenShortcutsModal={() => setShortcutsModalOpen(true)}
        onSelectView={setView}
      />
    </div>
  );
}

export default App;
