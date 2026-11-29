import { useEffect, useMemo, useRef, useState } from 'react';
import { getShortcutLabel, isMacPlatform } from '../../config/shortcuts';
import type { LessonMeta } from '../../content/catalog';
import type { BackupSyncController } from '../../hooks/useBackupSync';
import type { FocusTimerController } from '../../hooks/useFocusTimer';
import type { ThemeMode } from '../../hooks/useTheme';
import {
  getSwPrecacheState,
  isOfflinePackReady,
  refreshOfflinePack,
  subscribeSwPrecache,
  type SwPrecacheState,
} from '../../utils/serviceWorker';
import { FocusSessionTimer } from '../timers/FocusSessionTimer';

export type AppView =
  | 'lesson'
  | 'dashboard'
  | 'practice'
  | 'evolution'
  | 'playground'
  | 'guide';

export interface TopBarProps {
  view: AppView;
  onSelectView: (view: AppView) => void;
  practiceDueCount?: number;
  activeLessonMeta: LessonMeta | null;
  activeModuleTitle: string;
  activeIndex: number;
  totalLessons: number;
  hasPrev: boolean;
  hasNext: boolean;
  onPrevLesson: () => void;
  onNextLesson: () => void;
  onOpenOutline: () => void;
  onOpenCommandPalette: () => void;
  onOpenBackupModal: () => void;
  backup: BackupSyncController;
  focusTimer: FocusTimerController;
  canInstallPwa?: boolean;
  onInstallPwa?: () => void;
  theme: ThemeMode;
  onToggleTheme: (origin: { x: number; y: number }) => void;
  isCrossOriginIsolated: boolean;
  navigationLocked?: boolean;
  navigationLockLabel?: string;
}

export function TopBar({
  view,
  onSelectView,
  activeLessonMeta,
  activeModuleTitle,
  activeIndex,
  totalLessons,
  hasPrev,
  hasNext,
  onPrevLesson,
  onNextLesson,
  onOpenOutline,
  onOpenCommandPalette,
  onOpenBackupModal,
  backup,
  focusTimer,
  canInstallPwa = false,
  onInstallPwa,
  theme,
  onToggleTheme,
  isCrossOriginIsolated,
  navigationLocked = false,
  navigationLockLabel = '',
  practiceDueCount = 0,
}: TopBarProps) {
  const [cacheState, setCacheState] = useState<SwPrecacheState>(() =>
    getSwPrecacheState(),
  );
  const [statusPopoverOpen, setStatusPopoverOpen] = useState(false);
  const [statusHovered, setStatusHovered] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true,
  );
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const isMac = useMemo(() => isMacPlatform(), []);

  useEffect(() => {
    return subscribeSwPrecache(setCacheState);
  }, []);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const showStatusPopover = statusPopoverOpen || statusHovered;

  useEffect(() => {
    if (!statusPopoverOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(e.target as Node)
      ) {
        setStatusPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [statusPopoverOpen]);

  const cachePercent =
    cacheState.total > 0
      ? Math.min(100, Math.round((cacheState.loaded / cacheState.total) * 100))
      : 0;
  const offlineReady = isOfflinePackReady(cacheState);

  const shortModuleCode = activeModuleTitle.split('.')[0] ?? 'M1';

  const paletteShortcut = getShortcutLabel('commandPalette', isMac);
  const themeShortcut = getShortcutLabel('toggleTheme', isMac);

  const backupBadgeText = backup.localFileState === 'needs-permission'
    ? 'Cấp quyền'
    : backup.pendingGistSync
      ? 'Chờ mạng'
      : backup.isSyncingGist
        ? 'Đồng bộ...'
        : backup.lastLocalSaveTime
          ? `Lưu ${backup.lastLocalSaveTime}`
          : backup.lastGistSyncTime
            ? `Gist ${backup.lastGistSyncTime}`
            : 'Sao lưu';

  const backupDotClass =
    backup.localFileState === 'needs-permission' || backup.pendingGistSync
      ? 'bg-[var(--accent-amber)]'
      : backup.lastLocalSaveTime || backup.lastGistSyncTime
        ? 'bg-[var(--accent-success)]'
        : 'bg-[var(--text-muted)]';

  return (
    <header className="sticky top-0 z-30 flex h-12 shrink-0 items-center justify-between gap-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 sm:gap-2 sm:px-4">
      {/* Left: Colab Brand + 4 Main Navs */}
      <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
        <div className="flex shrink-0 items-center gap-2">
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent-colab-soft)] font-mono text-xs font-bold text-[var(--accent-colab)] ring-1 ring-[var(--accent-colab)]/35"
          >
            Py
          </span>
          <span className="hidden text-sm font-semibold tracking-tight text-[var(--text-primary)] 2xl:inline">
            PyVN Academy
          </span>
        </div>

        <nav
          aria-label="Chuyển chế độ học"
          className="flex items-center gap-0.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5 text-[11px] sm:text-xs"
        >
          <button
            type="button"
            data-testid="nav-lesson-btn"
            onClick={() => onSelectView('lesson')}
            className={`whitespace-nowrap rounded-md px-1.5 py-1 font-medium transition sm:px-2.5 ${
              view === 'lesson'
                ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span className="hidden sm:inline">Học bài</span>
            <span className="sm:hidden">Học</span>
          </button>
          <button
            type="button"
            data-testid="nav-dashboard-btn"
            aria-disabled={navigationLocked && view !== 'dashboard'}
            title={
              navigationLocked
                ? `Đang khóa chuyển bài (còn ${navigationLockLabel})`
                : 'Tổng quan tiến độ'
            }
            onClick={() => onSelectView('dashboard')}
            className={`whitespace-nowrap rounded-md px-1.5 py-1 font-medium transition sm:px-2.5 ${
              view === 'dashboard'
                ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                : navigationLocked
                  ? 'cursor-not-allowed text-[var(--text-muted)] opacity-60'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span className="hidden 2xl:inline">
              {navigationLocked && view === 'lesson' ? '🔒 ' : ''}Tổng quan tiến độ
            </span>
            <span className="2xl:hidden">
              {navigationLocked && view === 'lesson' ? '🔒 ' : ''}Tiến độ
            </span>
          </button>
          <button
            type="button"
            data-testid="nav-practice-btn"
            aria-disabled={navigationLocked && view !== 'practice'}
            title={
              navigationLocked
                ? `Đang khóa chuyển bài (còn ${navigationLockLabel})`
                : 'Kho Luyện Đề chuẩn LeetCode & Active Recall'
            }
            onClick={() => onSelectView('practice')}
            className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-1.5 py-1 font-medium transition sm:px-2.5 ${
              view === 'practice'
                ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                : navigationLocked
                  ? 'cursor-not-allowed text-[var(--text-muted)] opacity-60'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span className="hidden sm:inline">Luyện đề</span>
            <span className="sm:hidden">Đề</span>
            {practiceDueCount > 0 && (
              <span
                data-testid="practice-due-badge"
                aria-label={`${practiceDueCount} đợt Active Recall đến hạn`}
                className="inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--accent-amber)] px-1 font-mono text-[10px] font-bold leading-none text-[#181818]"
              >
                {practiceDueCount}
              </span>
            )}
          </button>
          <button
            type="button"
            data-testid="nav-evolution-btn"
            aria-disabled={navigationLocked && view !== 'evolution'}
            title={
              navigationLocked
                ? `Đang khóa chuyển bài (còn ${navigationLockLabel})`
                : 'Bài toán Tiến hóa (1 Đề — Nhiều Cấp Độ)'
            }
            onClick={() => onSelectView('evolution')}
            className={`whitespace-nowrap rounded-md px-1.5 py-1 font-medium transition sm:px-2.5 ${
              view === 'evolution'
                ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                : navigationLocked
                  ? 'cursor-not-allowed text-[var(--text-muted)] opacity-60'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span className="hidden sm:inline">Tiến hóa</span>
            <span className="sm:hidden">T.hóa</span>
          </button>
          <button
            type="button"
            data-testid="nav-playground-btn"
            aria-disabled={navigationLocked && view !== 'playground'}
            title={
              navigationLocked
                ? `Đang khóa chuyển bài (còn ${navigationLockLabel})`
                : 'Python 3.14 Playground'
            }
            onClick={() => onSelectView('playground')}
            className={`whitespace-nowrap rounded-md px-1.5 py-1 font-medium transition sm:px-2.5 ${
              view === 'playground'
                ? 'bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                : navigationLocked
                  ? 'cursor-not-allowed text-[var(--text-muted)] opacity-60'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <span className="hidden sm:inline">Playground</span>
            <span className="sm:hidden">Lab</span>
          </button>
        </nav>
      </div>

      {/* Center: Spacious Lesson Breadcrumb + Prev/Next */}
      {view === 'lesson' && activeLessonMeta && (
        <div className="hidden min-w-0 flex-1 items-center justify-center gap-1.5 md:flex">
          <button
            type="button"
            data-testid="topbar-breadcrumb-btn"
            onClick={onOpenOutline}
            title={`${activeLessonMeta.titleVi} — Mở mục lục 76 bài học`}
            className="flex min-w-0 flex-1 max-w-2xl items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs transition hover:border-[var(--border-strong)] xl:max-w-3xl"
          >
            <span className="shrink-0 font-mono font-semibold text-[var(--accent-colab)]">
              {shortModuleCode}
            </span>
            <span className="shrink-0 text-[var(--text-muted)]">/</span>
            <span className="truncate font-medium text-[var(--text-primary)]">
              {activeLessonMeta.titleVi}
            </span>
            <span className="shrink-0 font-mono text-[11px] text-[var(--text-muted)]">
              ({activeIndex + 1}/{totalLessons})
            </span>
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              data-testid="topbar-prev-lesson-btn"
              aria-label="Bài trước"
              aria-disabled={navigationLocked}
              title={
                navigationLocked
                  ? `Đang khóa chuyển bài (còn ${navigationLockLabel})`
                  : 'Bài trước'
              }
              disabled={!hasPrev}
              onClick={onPrevLesson}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs transition disabled:opacity-35 ${
                navigationLocked
                  ? 'cursor-not-allowed text-[var(--accent-amber)] opacity-60'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              {navigationLocked ? '🔒' : '←'}
            </button>
            <button
              type="button"
              data-testid="topbar-next-lesson-btn"
              aria-label="Bài tiếp theo"
              aria-disabled={navigationLocked}
              title={
                navigationLocked
                  ? `Đang khóa chuyển bài (còn ${navigationLockLabel})`
                  : 'Bài tiếp theo'
              }
              disabled={!hasNext}
              onClick={onNextLesson}
              className={`inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs transition disabled:opacity-35 ${
                navigationLocked
                  ? 'cursor-not-allowed text-[var(--accent-amber)] opacity-60'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]'
              }`}
            >
              {navigationLocked ? '🔒' : '→'}
            </button>
          </div>
        </div>
      )}

      {/* Right: Command Palette, Theme, Backup/Sync, PWA Install, Colab Runtime */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <button
          type="button"
          data-testid="command-palette-trigger"
          onClick={onOpenCommandPalette}
          title={`Tìm nhanh bài học & lệnh (${paletteShortcut})`}
          className="flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-xs text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-3.5 w-3.5"
          >
            <path
              d="M8.75 15a6.25 6.25 0 1 1 0-12.5 6.25 6.25 0 0 1 0 12.5Zm4.5-1.75 3.75 3.75"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
          <span className="hidden 2xl:inline">Tìm nhanh</span>
          <kbd className="hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 py-0.2 font-mono text-[10px] text-[var(--text-muted)] sm:inline">
            {paletteShortcut}
          </kbd>
        </button>

        <button
          type="button"
          data-testid="theme-toggle-btn"
          aria-label={
            theme === 'dark'
              ? 'Chuyển sang giao diện Sáng (Colab Light)'
              : 'Chuyển sang giao diện Tối (Colab Dark)'
          }
          title={
            theme === 'dark'
              ? `Đổi sang chế độ Sáng (${themeShortcut})`
              : `Đổi sang chế độ Tối (${themeShortcut})`
          }
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX || rect.left + rect.width / 2;
            const y = e.clientY || rect.top + rect.height / 2;
            onToggleTheme({ x, y });
          }}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          {theme === 'dark' ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4 text-[var(--accent-colab)]"
            >
              <circle
                cx="10"
                cy="10"
                r="3.5"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <path
                d="M10 2.2v1.8M10 16v1.8M3.8 3.8l1.3 1.3M14.9 14.9l1.3 1.3M2.2 10H4M16 10h1.8M3.8 16.2l1.3-1.3M14.9 5.1l1.3-1.3"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="h-4 w-4 text-[var(--accent-primary)]"
            >
              <path
                d="M15.8 12.6A6.5 6.5 0 0 1 7.4 4.2a6.5 6.5 0 1 0 8.4 8.4Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>

        {canInstallPwa && onInstallPwa && (
          <button
            type="button"
            data-testid="pwa-install-btn"
            onClick={onInstallPwa}
            title="Cài đặt PyVN Academy thành ứng dụng độc lập"
            className="hidden items-center gap-1 rounded-md border border-[var(--accent-colab)]/50 bg-[var(--accent-colab-soft)] px-2 py-1 text-[11px] font-semibold text-[var(--accent-colab)] transition hover:opacity-90 sm:inline-flex"
          >
            <span>Cài App</span>
          </button>
        )}

        {/* Focus Session Timer (50/10) */}
        <FocusSessionTimer timer={focusTimer} />

        {/* Compact Backup & Sync Button */}
        <button
          type="button"
          data-testid="topbar-backup-btn"
          onClick={onOpenBackupModal}
          title="Sao lưu & Đồng bộ đa lớp"
          aria-label="Mở Sao lưu và Đồng bộ"
          className="flex items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <span className={`h-1.5 w-1.5 rounded-full ${backupDotClass}`} />
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-3.5 w-3.5"
          >
            <path
              d="M6 15.5h8.2a3.3 3.3 0 0 0 .4-6.58A4.8 4.8 0 0 0 5.3 7.6 3.5 3.5 0 0 0 6 15.5Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span className="hidden 2xl:inline">{backupBadgeText}</span>
        </button>

        {/* Minimal Colab-style Runtime Dot Indicator (hover/click reveals COOP/COEP + Pyodide cache + Offline details) */}
        <div
          ref={popoverRef}
          className="relative"
          onMouseEnter={() => setStatusHovered(true)}
          onMouseLeave={() => setStatusHovered(false)}
        >
          <button
            type="button"
            data-testid="colab-status-pill"
            aria-label={`Trạng thái Runtime Python 3.14 (${isCrossOriginIsolated ? 'COOP/COEP: Đã bật' : 'COOP/COEP: Dự phòng'})`}
            aria-expanded={showStatusPopover}
            onClick={() => setStatusPopoverOpen((prev) => !prev)}
            className="flex h-7 items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-[11px] font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)]"
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                !isOnline
                  ? 'bg-[var(--accent-amber)]'
                  : isCrossOriginIsolated
                    ? 'bg-[var(--accent-success)]'
                    : 'bg-[var(--accent-amber)]'
              }`}
            />
            {!isOnline && (
              <span className="font-mono text-[10px] text-[var(--accent-amber)]">
                Offline
              </span>
            )}
            {isOnline && cacheState.phase === 'caching' && (
              <span className="font-mono text-[10px] text-[var(--accent-primary)]">
                {cachePercent}%
              </span>
            )}
          </button>

          {showStatusPopover && (
            <div className="absolute right-0 top-7 z-50 pt-2">
              <div
                data-testid="colab-status-popover"
                role="dialog"
                aria-label="Chi tiết trạng thái Runtime Python 3.14"
                className="w-72 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-3 text-xs shadow-xl"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--text-primary)]">
                    Runtime Pyodide 3.14 (WASM)
                  </span>
                  <span
                    data-testid="isolation-badge"
                    className={`shrink-0 whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                      isCrossOriginIsolated
                        ? 'bg-[var(--accent-success-soft)] text-[var(--accent-success)]'
                        : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                    }`}
                  >
                    {isCrossOriginIsolated ? 'COOP/COEP: Đã bật' : 'COOP/COEP: Dự phòng'}
                  </span>
                </div>

                <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  {isCrossOriginIsolated
                    ? 'Cross-Origin Isolation đang bật: input() tiếng Việt tương tác thời gian thực và dừng vòng lặp tức thì qua SharedArrayBuffer.'
                    : 'Chưa bật Cross-Origin Isolation: đang sử dụng hộp nhập stdin chuẩn bị sẵn.'}
                </p>

                <div className="mt-2.5 space-y-1.5 border-t border-[var(--border-subtle)] pt-2">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-[var(--text-secondary)]">
                      Gói học Offline
                    </span>
                    <span
                      data-testid="offline-pack-status"
                      className={`font-mono font-semibold ${
                        offlineReady
                          ? 'text-[var(--accent-success)]'
                          : cacheState.phase === 'error'
                            ? 'text-[var(--accent-danger)]'
                            : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {offlineReady
                        ? 'Sẵn sàng 100%'
                        : cacheState.phase === 'caching'
                          ? `Đang tải ${cachePercent}%`
                          : cacheState.phase === 'error'
                            ? `Chưa đủ (${cachePercent}%)`
                            : cacheState.phase === 'unsupported'
                              ? 'Không hỗ trợ'
                              : 'Đang kiểm tra'}
                    </span>
                  </div>
                  {typeof cacheState.appTotal === 'number' &&
                    cacheState.appTotal > 0 && (
                      <p className="text-[10px] text-[var(--text-muted)]">
                        {cacheState.appLoaded ?? 0}/{cacheState.appTotal} tệp học
                        (M1..M11 &amp; Tiến hóa) •{' '}
                        {cacheState.pyodideLoaded ?? 0}/
                        {cacheState.pyodideTotal ?? 5} lõi Pyodide
                      </p>
                    )}
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[var(--text-secondary)]">
                      Trạng thái mạng
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        isOnline
                          ? 'text-[var(--accent-success)]'
                          : 'text-[var(--accent-amber)]'
                      }`}
                    >
                      {isOnline ? 'Trực tuyến' : 'Offline (Ngoại tuyến)'}
                    </span>
                  </div>
                  {cacheState.phase === 'caching' && (
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-inset)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-300"
                        style={{ width: `${cachePercent}%` }}
                      />
                    </div>
                  )}
                  <button
                    type="button"
                    data-testid="refresh-offline-pack-btn"
                    disabled={cacheState.phase === 'caching'}
                    onClick={() => void refreshOfflinePack()}
                    className="mt-1 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--border-strong)] disabled:opacity-50"
                  >
                    {cacheState.phase === 'caching'
                      ? `Đang tải gói Offline (${cachePercent}%)...`
                      : 'Kiểm tra / Tải lại gói Offline'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
