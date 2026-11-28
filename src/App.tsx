import { useEffect, useState } from 'react';
import { Playground } from './components/Playground';
import { ProgressDashboard } from './components/ProgressDashboard';
import { CommandPalette } from './components/colab/CommandPalette';
import { LeftIconRail } from './components/colab/LeftIconRail';
import { OutlineDrawer } from './components/colab/OutlineDrawer';
import { ScratchpadDrawer } from './components/colab/ScratchpadDrawer';
import { TopBar, type AppView } from './components/colab/TopBar';
import { LessonWorkspace } from './components/lesson/LessonWorkspace';
import { ALL_LESSONS, CURRICULUM_MODULES } from './content';
import { useTheme } from './hooks/useTheme';
import { useWorkspacePrefs } from './hooks/useWorkspacePrefs';

export function App() {
  const [view, setView] = useState<AppView>('lesson');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    ALL_LESSONS[0]?.id ?? '',
  );
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [variablesSignal, setVariablesSignal] = useState(0);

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

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
        return;
      }

      if (event.altKey && !event.ctrlKey && !event.metaKey) {
        const key = event.key.toLowerCase();
        if (key === 't') {
          event.preventDefault();
          toggleTheme();
        } else if (key === '\\') {
          event.preventDefault();
          toggleLayoutMode();
        } else if (key === 'f') {
          event.preventDefault();
          toggleFocusMode();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toggleFocusMode, toggleLayoutMode, toggleTheme]);

  const handleSelectLesson = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setView('lesson');
  };

  const handleOpenVariables = () => {
    if (view !== 'lesson') {
      setView('lesson');
    }
    setVariablesSignal((prev) => prev + 1);
  };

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
            onOpenVariables={handleOpenVariables}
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
              variablesSignal={variablesSignal}
            />
          ) : view === 'dashboard' ? (
            <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
              <ProgressDashboard onOpenLesson={handleSelectLesson} />
            </div>
          ) : (
            <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
              <Playground theme={theme} />
            </div>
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
        onSelectView={setView}
      />
    </div>
  );
}

export default App;
