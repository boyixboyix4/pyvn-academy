import { useState } from 'react';
import { Playground } from './components/Playground';
import { ProgressDashboard } from './components/ProgressDashboard';
import { PyodideCacheBanner } from './components/PyodideCacheBanner';
import { LessonWorkspace } from './components/lesson/LessonWorkspace';
import { ALL_LESSONS, CURRICULUM_MODULES } from './content';

type AppView = 'lesson' | 'dashboard' | 'playground';

export function App() {
  const [view, setView] = useState<AppView>('lesson');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    ALL_LESSONS[0]?.id ?? '',
  );

  const activeIndex = Math.max(
    0,
    ALL_LESSONS.findIndex((lesson) => lesson.id === selectedLessonId),
  );
  const activeLesson = ALL_LESSONS[activeIndex] ?? ALL_LESSONS[0];
  const activeModule =
    CURRICULUM_MODULES.find((m) => m.id === activeLesson?.moduleId) ??
    CURRICULUM_MODULES[0];
  const visibleLessons = activeModule?.lessons ?? ALL_LESSONS;

  const prevLesson = activeIndex > 0 ? ALL_LESSONS[activeIndex - 1] : null;
  const nextLesson =
    activeIndex < ALL_LESSONS.length - 1 ? ALL_LESSONS[activeIndex + 1] : null;

  const isCrossOriginIsolated =
    typeof window !== 'undefined' && window.crossOriginIsolated === true;

  const handleOpenLessonFromDashboard = (lessonId: string) => {
    setSelectedLessonId(lessonId);
    setView('lesson');
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-3 py-3 sm:gap-3 sm:px-6 sm:py-3.5">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/20 font-mono text-xs font-bold text-emerald-300 ring-1 ring-emerald-500/40 sm:h-9 sm:w-9 sm:text-sm">
              Py
            </span>
            <div className="min-w-0">
              <h1 className="text-base font-semibold tracking-tight text-white sm:text-lg">
                PyVN Academy
              </h1>
              <p className="truncate text-[11px] text-slate-400 sm:text-xs">
                Học Python 3.14 tương tác tiếng Việt — 100% trên trình duyệt
              </p>
            </div>
          </div>

          <nav
            aria-label="Chuyển chế độ học"
            className="flex w-full items-center justify-between gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1 text-xs sm:w-auto sm:justify-start sm:gap-1.5"
          >
            <button
              type="button"
              data-testid="nav-lesson-btn"
              onClick={() => setView('lesson')}
              className={`flex-1 rounded-md px-2 py-1.5 text-center font-semibold transition sm:flex-none sm:px-3 ${
                view === 'lesson'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Học bài
            </button>
            <button
              type="button"
              data-testid="nav-dashboard-btn"
              onClick={() => setView('dashboard')}
              className={`flex-1 rounded-md px-2 py-1.5 text-center font-semibold transition sm:flex-none sm:px-3 ${
                view === 'dashboard'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Tổng quan tiến độ
            </button>
            <button
              type="button"
              data-testid="nav-playground-btn"
              onClick={() => setView('playground')}
              className={`flex-1 rounded-md px-2 py-1.5 text-center font-semibold transition sm:flex-none sm:px-3 ${
                view === 'playground'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Playground
            </button>
          </nav>

          <div className="flex w-full flex-wrap items-center justify-between gap-2 sm:w-auto sm:justify-end">
            {view === 'lesson' && ALL_LESSONS.length > 1 && (
              <select
                aria-label="Chọn bài học"
                data-testid="lesson-selector"
                value={activeLesson?.id ?? ''}
                onChange={(e) => setSelectedLessonId(e.target.value)}
                className="max-w-full flex-1 truncate rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 focus:border-sky-500 focus:outline-none sm:max-w-[260px] sm:flex-none"
              >
                {ALL_LESSONS.map((lesson) => (
                  <option key={lesson.id} value={lesson.id}>
                    {lesson.id} — {lesson.titleVi}
                  </option>
                ))}
              </select>
            )}

            <div
              data-testid="isolation-badge"
              className={`rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 sm:px-3 sm:text-xs ${
                isCrossOriginIsolated
                  ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/40'
                  : 'bg-amber-500/15 text-amber-300 ring-amber-500/40'
              }`}
            >
              {isCrossOriginIsolated
                ? 'COOP/COEP: Đã bật'
                : 'COOP/COEP: Dự phòng'}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-4 px-3 py-4 sm:px-6 sm:py-5">
        <PyodideCacheBanner />

        {view === 'lesson' && activeLesson ? (
          <>
            {/* Thanh chọn nhanh Học phần, Bài học & Dự án thực chiến trên Web */}
            <div
              data-testid="curriculum-bar"
              className="space-y-2.5 rounded-xl border border-slate-800 bg-slate-900/60 p-3 sm:p-3.5"
            >
              {CURRICULUM_MODULES.length > 1 && (
                <div className="flex gap-1.5 overflow-x-auto border-b border-slate-800/80 pb-2 sm:flex-wrap sm:overflow-visible">
                  {CURRICULUM_MODULES.map((mod) => {
                    const isModActive = mod.id === activeModule?.id;
                    return (
                      <button
                        key={mod.id}
                        type="button"
                        data-testid={`module-tab-${mod.id}`}
                        onClick={() => {
                          const firstInMod = mod.lessons[0];
                          if (firstInMod) setSelectedLessonId(firstInMod.id);
                        }}
                        className={`shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                          isModActive
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-950/70 text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                      >
                        {mod.titleVi} ({mod.lessons.length})
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30">
                    {activeModule?.titleVi ?? 'Lộ trình học'}
                  </span>
                  <span className="text-xs text-slate-400">
                    ({activeIndex + 1}/{ALL_LESSONS.length})
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={!prevLesson}
                    onClick={() => prevLesson && setSelectedLessonId(prevLesson.id)}
                    className="rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs text-slate-200 transition hover:bg-slate-700 disabled:opacity-40"
                  >
                    ← Bài trước
                  </button>
                  <button
                    type="button"
                    disabled={!nextLesson}
                    onClick={() => nextLesson && setSelectedLessonId(nextLesson.id)}
                    className="rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs text-slate-200 transition hover:bg-slate-700 disabled:opacity-40"
                  >
                    Bài tiếp theo →
                  </button>
                </div>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0">
                {visibleLessons.map((item) => {
                  const isProject = /-p\d{2}-/.test(item.id);
                  const isActive = item.id === activeLesson.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`lesson-pill-${item.id}`}
                      onClick={() => setSelectedLessonId(item.id)}
                      className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition sm:shrink sm:px-3 ${
                        isActive
                          ? isProject
                            ? 'bg-amber-500 font-semibold text-slate-950 shadow-sm'
                            : 'bg-sky-600 font-semibold text-white shadow-sm'
                          : isProject
                            ? 'border border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
                            : 'border border-slate-800 bg-slate-950/70 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <span className="font-mono text-[11px] opacity-80">
                        {isProject ? 'DỰ ÁN' : `BÀI ${item.order}`}
                      </span>
                      <span className="max-w-[200px] truncate sm:max-w-none">
                        {item.titleVi}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <LessonWorkspace lesson={activeLesson} />
          </>
        ) : view === 'dashboard' ? (
          <ProgressDashboard onOpenLesson={handleOpenLessonFromDashboard} />
        ) : (
          <Playground />
        )}
      </main>
    </div>
  );
}

export default App;
