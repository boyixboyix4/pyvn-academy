import type { RailDrawer } from '../../hooks/useWorkspacePrefs';

export interface LeftIconRailProps {
  activeDrawer: RailDrawer;
  onToggleDrawer: (drawer: Exclude<RailDrawer, null>) => void;
  onOpenVariables: () => void;
  focusMode: boolean;
  onToggleFocusMode: () => void;
  isLessonView: boolean;
}

export function LeftIconRail({
  activeDrawer,
  onToggleDrawer,
  onOpenVariables,
  focusMode,
  onToggleFocusMode,
  isLessonView,
}: LeftIconRailProps) {
  const itemBase =
    'relative flex h-10 w-10 items-center justify-center rounded-lg transition text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] disabled:opacity-35 disabled:pointer-events-none';
  const activeClass =
    'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]';

  return (
    <>
      {/* Desktop Left Icon Rail (48px) */}
      <aside
        aria-label="Thanh công cụ bên trái Colab"
        className="hidden w-12 shrink-0 flex-col items-center justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 md:flex"
      >
        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            data-testid="rail-outline-btn"
            onClick={() => onToggleDrawer('outline')}
            title="Mục lục 11 học phần (M1..M11)"
            aria-label="Mục lục bài học"
            className={`${itemBase} ${activeDrawer === 'outline' ? activeClass : ''}`}
          >
            {activeDrawer === 'outline' && (
              <span className="absolute left-0 h-5 w-0.5 rounded-r bg-[var(--accent-colab)]" />
            )}
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4.5 w-4.5"
            >
              <path
                d="M4 5.5h12M4 10h9M4 14.5h12"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>

          <button
            type="button"
            data-testid="rail-files-btn"
            disabled={!isLessonView}
            onClick={() => onToggleDrawer('files')}
            title="Quản lý tệp ảo (MEMFS / IDBFS)"
            aria-label="Tệp ảo bài học"
            className={`${itemBase} ${activeDrawer === 'files' ? activeClass : ''}`}
          >
            {activeDrawer === 'files' && (
              <span className="absolute left-0 h-5 w-0.5 rounded-r bg-[var(--accent-colab)]" />
            )}
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4.5 w-4.5"
            >
              <path
                d="M3 5.5A1.5 1.5 0 0 1 4.5 4H8l1.6 1.8h5.9A1.5 1.5 0 0 1 17 7.3v7.2a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 14.5v-9Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            data-testid="rail-variables-btn"
            disabled={!isLessonView}
            onClick={onOpenVariables}
            title="Trình theo dõi biến & từng bước (sys.settrace)"
            aria-label="Xem biến thực thi"
            className={itemBase}
          >
            <span className="font-mono text-xs font-bold tracking-tight">
              {'{x}'}
            </span>
          </button>

          <button
            type="button"
            data-testid="rail-scratchpad-btn"
            onClick={() => onToggleDrawer('scratchpad')}
            title="Nháp code nhanh (Scratchpad)"
            aria-label="Mở ngăn nháp code"
            className={`${itemBase} ${activeDrawer === 'scratchpad' ? activeClass : ''}`}
          >
            {activeDrawer === 'scratchpad' && (
              <span className="absolute left-0 h-5 w-0.5 rounded-r bg-[var(--accent-colab)]" />
            )}
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4.5 w-4.5"
            >
              <path
                d="m7 6.5-3.5 3.5L7 13.5M13 6.5l3.5 3.5L13 13.5M11 4.5l-2 11"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <button
            type="button"
            data-testid="rail-focus-btn"
            onClick={onToggleFocusMode}
            title="Chế độ Tập trung (Alt+F)"
            aria-label="Bật chế độ Tập trung"
            className={`${itemBase} ${focusMode ? activeClass : ''}`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4.5 w-4.5"
            >
              <path
                d="M3.5 7V4.5a1 1 0 0 1 1-1H7M13 3.5h2.5a1 1 0 0 1 1 1V7M16.5 13v2.5a1 1 0 0 1-1 1H13M7 16.5H4.5a1 1 0 0 1-1-1V13"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Icon Bar (< 768px) */}
      <nav
        aria-label="Thanh công cụ nhanh trên di động"
        className="fixed inset-x-0 bottom-0 z-30 flex h-12 items-center justify-around border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 md:hidden"
      >
        <button
          type="button"
          onClick={() => onToggleDrawer('outline')}
          className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
            activeDrawer === 'outline'
              ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <span>Mục lục</span>
        </button>
        <button
          type="button"
          disabled={!isLessonView}
          onClick={() => onToggleDrawer('files')}
          className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium disabled:opacity-40 ${
            activeDrawer === 'files'
              ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <span>Tệp</span>
        </button>
        <button
          type="button"
          disabled={!isLessonView}
          onClick={onOpenVariables}
          className="rounded-md px-2 py-1 font-mono text-[11px] font-semibold text-[var(--text-secondary)] disabled:opacity-40"
        >
          {'{x}'} Biến
        </button>
        <button
          type="button"
          onClick={() => onToggleDrawer('scratchpad')}
          className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${
            activeDrawer === 'scratchpad'
              ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <span>Nháp</span>
        </button>
        <button
          type="button"
          onClick={onToggleFocusMode}
          className="rounded-md px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)]"
        >
          Tập trung
        </button>
      </nav>
    </>
  );
}
