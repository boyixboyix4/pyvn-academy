import { useEffect, useMemo, useState } from 'react';
import { CURRICULUM_META_MODULES } from '../../content/catalog';
import {
  loadAllLessonProgress,
  PROGRESS_UPDATED_EVENT,
  type LessonProgress,
} from '../../utils/progressStore';

export interface OutlineDrawerProps {
  isOpen: boolean;
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  onClose: () => void;
  navigationLocked?: boolean;
}

function normalizeVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function OutlineDrawer({
  isOpen,
  activeLessonId,
  onSelectLesson,
  onClose,
  navigationLocked = false,
}: OutlineDrawerProps) {
  const [filterText, setFilterText] = useState('');
  const [progressMap, setProgressMap] = useState<Record<string, LessonProgress>>(
    () => loadAllLessonProgress(),
  );

  const activeModuleId = useMemo(() => {
    return (
      CURRICULUM_META_MODULES.find((mod) =>
        mod.lessons.some((l) => l.id === activeLessonId),
      )?.id ?? CURRICULUM_META_MODULES[0]?.id ?? ''
    );
  }, [activeLessonId]);

  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(
    () => ({ [activeModuleId]: true }),
  );

  useEffect(() => {
    if (activeModuleId) {
      setExpandedModules((prev) => ({ ...prev, [activeModuleId]: true }));
    }
  }, [activeModuleId]);

  useEffect(() => {
    const refresh = () => setProgressMap(loadAllLessonProgress());
    window.addEventListener(PROGRESS_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(PROGRESS_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const normalizedQuery = normalizeVietnamese(filterText.trim());

  if (!isOpen) return null;

  return (
    <>
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 top-12 z-30 bg-black/40 backdrop-blur-[1px]"
      />
      <aside
        data-testid="outline-drawer"
        aria-label="Mục lục khóa học PyVN Academy"
        className="fixed bottom-12 left-0 top-12 z-40 flex w-80 max-w-[88vw] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl md:bottom-0 md:left-12"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3.5 py-2.5">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
              Mục lục 11 học phần
            </h2>
            <p className="text-[11px] text-[var(--text-secondary)]">
              76 bài học &amp; dự án thực chiến
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng mục lục"
            onClick={onClose}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            ×
          </button>
        </div>

        <div className="border-b border-[var(--border-subtle)] p-2.5">
          <input
            type="search"
            data-testid="outline-filter-input"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Lọc bài học (vd: vòng lặp, oop, p12)..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        <div className="flex-1 space-y-1.5 overflow-y-auto p-2.5">
          {CURRICULUM_META_MODULES.map((mod) => {
            const matchingLessons = normalizedQuery
              ? mod.lessons.filter((lesson) => {
                  const haystack = normalizeVietnamese(
                    `${lesson.id} ${lesson.titleVi} ${mod.titleVi}`,
                  );
                  return haystack.includes(normalizedQuery);
                })
              : mod.lessons;

            if (normalizedQuery && matchingLessons.length === 0) {
              return null;
            }

            const completedCount = mod.lessons.filter(
              (l) => progressMap[l.id]?.codingPassed === true,
            ).length;
            const fastTrackedCount = mod.lessons.filter(
              (l) =>
                progressMap[l.id]?.codingPassed !== true &&
                progressMap[l.id]?.fastTracked === true,
            ).length;
            const percent =
              mod.lessons.length > 0
                ? Math.round((completedCount / mod.lessons.length) * 100)
                : 0;

            const isExpanded =
              Boolean(normalizedQuery) || Boolean(expandedModules[mod.id]);
            const isModuleActive = mod.id === activeModuleId;

            return (
              <div
                key={mod.id}
                className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
              >
                <button
                  type="button"
                  data-testid={`module-tab-${mod.id}`}
                  onClick={() => {
                    const firstInMod = mod.lessons[0];
                    if (firstInMod && !isModuleActive) {
                      if (!navigationLocked) {
                        setExpandedModules((prev) => ({
                          ...prev,
                          [mod.id]: true,
                        }));
                      }
                      onSelectLesson(firstInMod.id);
                    } else {
                      setExpandedModules((prev) => ({
                        ...prev,
                        [mod.id]: !prev[mod.id],
                      }));
                    }
                  }}
                  className={`flex w-full flex-col gap-1.5 px-3 py-2 text-left transition hover:bg-[var(--bg-hover)] ${
                    isModuleActive ? 'bg-[var(--accent-colab-soft)]/50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      {mod.titleVi}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-[var(--text-secondary)]">
                      {completedCount}/{mod.lessons.length}
                      {fastTrackedCount > 0 ? ` · ⚡${fastTrackedCount}` : ''}
                    </span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--bg-inset)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent-success)] transition-all duration-300"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="space-y-1 border-t border-[var(--border-subtle)] p-1.5">
                    {matchingLessons.map((item) => {
                      const isProject = /-p\d{2}-/.test(item.id);
                      const isActive = item.id === activeLessonId;
                      const prog = progressMap[item.id];
                      const isDone = prog?.codingPassed === true;
                      const isFastTracked = !isDone && prog?.fastTracked === true;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-testid={`lesson-pill-${item.id}`}
                          onClick={() => {
                            onSelectLesson(item.id);
                            if (!navigationLocked && window.innerWidth < 768) {
                              onClose();
                            }
                          }}
                          className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition ${
                            isActive
                              ? 'bg-[var(--accent-primary-soft)] font-semibold text-[var(--accent-primary)]'
                              : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] ${
                              isProject
                                ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                                : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                            }`}
                          >
                            {isProject ? 'DỰ ÁN' : `B${item.order}`}
                          </span>
                          <span className="min-w-0 flex-1 truncate">
                            {item.titleVi}
                          </span>
                          {typeof prog?.bestScore === 'number' && isDone && (
                            <span
                              title="Điểm chất lượng code cao nhất"
                              className="shrink-0 rounded bg-[var(--inline-code-bg)] px-1 py-0.2 font-mono text-[10px] text-[var(--text-secondary)]"
                            >
                              {Number.isInteger(prog.bestScore)
                                ? prog.bestScore.toFixed(0)
                                : prog.bestScore.toFixed(1)}
                            </span>
                          )}
                          {isDone ? (
                            <span
                              aria-label="Đã hoàn thành"
                              className="shrink-0 text-[11px] text-[var(--accent-success)]"
                            >
                              ✔
                            </span>
                          ) : isFastTracked ? (
                            <span
                              data-testid={`lesson-fast-tracked-${item.id}`}
                              aria-label="Đã nhảy cấp (có thể quay lại làm)"
                              title="Đã nhảy cấp (Fast-Track) — có thể quay lại làm bất cứ lúc nào"
                              className="shrink-0 rounded bg-[var(--accent-primary-soft)] px-1 py-0.2 text-[10px] font-semibold text-[var(--accent-primary)]"
                            >
                              ⚡
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>
    </>
  );
}
