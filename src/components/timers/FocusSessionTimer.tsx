import { useEffect, useMemo, useRef, useState } from 'react';
import { getShortcutLabel, isMacPlatform } from '../../config/shortcuts';
import type { FocusTimerController } from '../../hooks/useFocusTimer';

export interface FocusSessionTimerProps {
  timer: FocusTimerController;
  compact?: boolean;
}

function formatMMSS(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function FocusSessionTimer({
  timer,
  compact = false,
}: FocusSessionTimerProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [customWork, setCustomWork] = useState(String(timer.workMinutes));
  const [customBreak, setCustomBreak] = useState(String(timer.breakMinutes));
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isMac = useMemo(() => isMacPlatform(), []);
  const focusTimerShortcut = getShortcutLabel('toggleFocusTimer', isMac);

  useEffect(() => {
    setCustomWork(String(timer.workMinutes));
    setCustomBreak(String(timer.breakMinutes));
  }, [timer.breakMinutes, timer.workMinutes]);

  useEffect(() => {
    if (!popoverOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [popoverOpen]);

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-center overflow-hidden rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px]">
        <button
          type="button"
          data-testid="focus-timer-toggle-btn"
          onClick={timer.toggleRunning}
          title={`${timer.isRunning ? 'Tạm dừng' : 'Bắt đầu'} Nhịp Học Sâu (${focusTimerShortcut})`}
          aria-label={timer.isRunning ? 'Tạm dừng đồng hồ học sâu' : 'Bắt đầu đồng hồ học sâu'}
          className={`flex items-center gap-1 px-2 py-1 font-mono font-semibold transition hover:bg-[var(--bg-hover)] ${
            timer.isRunning
              ? timer.phase === 'focus'
                ? 'text-[var(--accent-colab)]'
                : 'text-[var(--accent-success)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <span>{timer.isRunning ? '⏸' : '⏱'}</span>
          <span data-testid="focus-timer-clock">{formatMMSS(timer.secondsLeft)}</span>
          {!compact && (
            <span className="hidden text-[10px] font-normal text-[var(--text-muted)] xl:inline">
              {timer.phase === 'focus' ? 'Học' : 'Nghỉ'}
            </span>
          )}
        </button>
        <button
          type="button"
          data-testid="focus-timer-pill"
          aria-label="Cài đặt Nhịp Học Sâu"
          title={`Tùy chỉnh nhịp học sâu 50/10, 25/5 (${focusTimerShortcut})`}
          onClick={() => setPopoverOpen((prev) => !prev)}
          className="border-l border-[var(--border-subtle)] px-1.5 py-1 text-[10px] text-[var(--text-muted)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
        >
          ▾
        </button>
      </div>

      {popoverOpen && (
        <div
          data-testid="focus-timer-popover"
          role="dialog"
          aria-label="Cài đặt Nhịp Học Sâu"
          className="absolute right-0 top-9 z-50 w-72 space-y-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-3 text-xs shadow-xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-[var(--text-primary)]">
                Nhịp Học Sâu ({timer.phase === 'focus' ? 'Tập trung' : 'Nghỉ ngơi'})
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Phím tắt: <kbd className="font-mono">{focusTimerShortcut}</kbd>
              </p>
            </div>
            <button
              type="button"
              data-testid="focus-timer-sound-btn"
              onClick={timer.toggleSound}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {timer.soundEnabled ? '🔔 Bật âm' : '🔕 Tắt âm'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              data-testid="focus-preset-50-10"
              onClick={() => timer.selectPreset('50/10')}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium transition ${
                timer.preset === '50/10'
                  ? 'border-[var(--accent-colab)] bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              50 / 10 (Mặc định)
            </button>
            <button
              type="button"
              data-testid="focus-preset-25-5"
              onClick={() => timer.selectPreset('25/5')}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-medium transition ${
                timer.preset === '25/5'
                  ? 'border-[var(--accent-colab)] bg-[var(--accent-colab-soft)] text-[var(--accent-colab)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
              }`}
            >
              25 / 5 (Pomodoro)
            </button>
          </div>

          <div className="flex items-end gap-2 border-t border-[var(--border-subtle)] pt-2.5">
            <label className="flex-1 text-[11px] text-[var(--text-secondary)]">
              Học (phút)
              <input
                type="number"
                min={1}
                max={120}
                value={customWork}
                onChange={(e) => setCustomWork(e.target.value)}
                className="mt-1 w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 font-mono text-xs text-[var(--text-primary)]"
              />
            </label>
            <label className="flex-1 text-[11px] text-[var(--text-secondary)]">
              Nghỉ (phút)
              <input
                type="number"
                min={1}
                max={60}
                value={customBreak}
                onChange={(e) => setCustomBreak(e.target.value)}
                className="mt-1 w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 font-mono text-xs text-[var(--text-primary)]"
              />
            </label>
            <button
              type="button"
              onClick={() =>
                timer.selectPreset(
                  'custom',
                  Number(customWork) || 50,
                  Number(customBreak) || 10,
                )
              }
              className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent-colab)]"
            >
              Áp dụng
            </button>
          </div>

          <div className="flex items-center gap-2 border-t border-[var(--border-subtle)] pt-2">
            <button
              type="button"
              onClick={timer.toggleRunning}
              className="flex-1 rounded-lg bg-[var(--accent-colab-solid)] px-3 py-1.5 font-semibold text-white transition hover:opacity-90"
            >
              {timer.isRunning ? 'Tạm dừng' : 'Bắt đầu'}
            </button>
            <button
              type="button"
              data-testid="focus-timer-reset-btn"
              onClick={timer.resetTimer}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Đặt lại
            </button>
          </div>
        </div>
      )}

      {timer.phaseNoticeVi && (
        <div
          data-testid="focus-timer-notice"
          role="status"
          className="fixed bottom-16 right-4 z-50 flex max-w-xs items-start gap-2 rounded-xl border border-[var(--accent-colab)]/55 bg-[var(--bg-elevated)] p-3 text-xs text-[var(--text-primary)] shadow-2xl md:bottom-4"
        >
          <span className="text-[var(--accent-colab)]">⏱</span>
          <p className="flex-1 leading-relaxed">{timer.phaseNoticeVi}</p>
          <button
            type="button"
            aria-label="Đóng thông báo đồng hồ"
            onClick={timer.dismissNotice}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            ×
          </button>
        </div>
      )}
    </div>
  );
}
