import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { getShortcutLabel, isMacPlatform } from '../config/shortcuts';
import type { OutputEntry, PyodideStatus } from '../workers/protocol';

export interface TerminalPanelProps {
  status: PyodideStatus;
  statusMessageVi: string;
  pythonVersion: string | null;
  isRunning: boolean;
  waitingForInput: boolean;
  isCrossOriginIsolated: boolean;
  outputs: OutputEntry[];
  lastDurationMs: number | null;
  preloadedStdinText: string;
  onPreloadedStdinChange: (value: string) => void;
  onSubmitStdin: (line: string) => void;
  onClear: () => void;
  onRestartWorker?: () => void;
}

export function TerminalPanel({
  status,
  statusMessageVi,
  pythonVersion,
  isRunning,
  waitingForInput,
  isCrossOriginIsolated,
  outputs,
  lastDurationMs,
  preloadedStdinText,
  onPreloadedStdinChange,
  onSubmitStdin,
  onClear,
  onRestartWorker,
}: TerminalPanelProps) {
  const [stdinDraft, setStdinDraft] = useState('');
  const outputContainerRef = useRef<HTMLDivElement | null>(null);
  const stdinInputRef = useRef<HTMLInputElement | null>(null);
  const isMac = useMemo(() => isMacPlatform(), []);
  const runShortcut = getShortcutLabel('run', isMac);

  useEffect(() => {
    const container = outputContainerRef.current;
    if (container && (outputs.length > 0 || waitingForInput)) {
      container.scrollTop = container.scrollHeight;
    }
  }, [outputs, waitingForInput]);

  useEffect(() => {
    if (waitingForInput) {
      stdinInputRef.current?.focus({ preventScroll: true });
    }
  }, [waitingForInput]);

  const handleStdinSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmitStdin(stdinDraft);
    setStdinDraft('');
  };

  const statusBadgeClass =
    status === 'ready'
      ? 'bg-[var(--accent-success-soft)] text-[var(--accent-success)]'
      : status === 'error'
        ? 'bg-[var(--accent-danger-soft)] text-[var(--accent-danger)]'
        : 'bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]';

  return (
    <div className="flex h-full min-h-[260px] flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
            Kết quả đầu ra
          </span>
          <span
            data-testid="pyodide-status"
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${statusBadgeClass}`}
          >
            {isRunning
              ? 'Đang chạy...'
              : status === 'ready' && pythonVersion
                ? `Sẵn sàng (Python ${pythonVersion})`
                : statusMessageVi}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {lastDurationMs !== null && !isRunning && (
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {lastDurationMs} ms
            </span>
          )}
          <button
            type="button"
            title="Xóa màn hình Terminal"
            onClick={onClear}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            Xóa màn hình
          </button>
        </div>
      </div>

      {!isCrossOriginIsolated && (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--accent-amber-soft)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]">
          <p className="font-medium text-[var(--accent-amber)]">
            Chế độ dự phòng stdin (trình duyệt chưa bật Cross-Origin Isolation)
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            Nhập sẵn mỗi dòng cho từng lệnh <code>input()</code> trước khi nhấn
            nút ▶ Chạy thử:
          </p>
          <textarea
            aria-label="Dữ liệu đầu vào stdin chuẩn bị sẵn"
            value={preloadedStdinText}
            onChange={(e) => onPreloadedStdinChange(e.target.value)}
            rows={2}
            placeholder={'Ví dụ:\nPhát\nQuy Nhơn'}
            className="mt-1.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>
      )}

      {status === 'error' && (
        <div
          data-testid="worker-error-banner"
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--accent-danger)]/40 bg-[var(--accent-danger-soft)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
        >
          <p className="min-w-0 flex-1 leading-relaxed text-[var(--accent-danger)]">
            {statusMessageVi}
          </p>
          <div className="flex shrink-0 items-center gap-1.5">
            {onRestartWorker && (
              <button
                type="button"
                data-testid="restart-python-btn"
                onClick={onRestartWorker}
                className="rounded-md bg-[var(--accent-danger-solid)] px-3 py-1 font-semibold text-white transition hover:opacity-90"
              >
                Thử khởi động lại Python
              </button>
            )}
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1 font-medium text-[var(--text-primary)] hover:border-[var(--accent-colab)]"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      )}

      <div
        ref={outputContainerRef}
        data-testid="terminal-output"
        className="max-h-[380px] flex-1 overflow-y-auto bg-[var(--bg-inset)] p-3.5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap"
      >
        {outputs.length === 0 ? (
          <p className="text-[var(--text-muted)]">
            {status === 'loading'
              ? statusMessageVi
              : status === 'error'
                ? 'Chưa thể khởi chạy Python 3.14. Hãy bấm "Thử khởi động lại Python" ở thanh thông báo phía trên.'
                : `Nhấn nút ▶ Chạy thử (${runShortcut}) để thực thi chương trình Python của bạn.`}
          </p>
        ) : (
          outputs.map((entry, idx) => {
            const colorClass =
              entry.stream === 'stderr'
                ? 'text-[var(--accent-danger)]'
                : entry.stream === 'stdin'
                  ? 'font-semibold text-[var(--accent-success)]'
                  : entry.stream === 'system'
                    ? 'italic text-[var(--accent-amber)]'
                    : 'text-[var(--text-primary)]';
            return (
              <span key={idx} className={colorClass}>
                {entry.text}
              </span>
            );
          })
        )}
      </div>

      {waitingForInput && (
        <form
          onSubmit={handleStdinSubmit}
          data-testid="stdin-form"
          className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2"
        >
          <span className="font-mono text-xs font-semibold text-[var(--accent-success)]">
            input() &gt;
          </span>
          <input
            ref={stdinInputRef}
            data-testid="stdin-input"
            type="text"
            value={stdinDraft}
            onChange={(e) => setStdinDraft(e.target.value)}
            placeholder="Nhập dữ liệu tiếng Việt rồi nhấn Enter..."
            className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 font-mono text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <button
            type="submit"
            data-testid="stdin-submit"
            className="rounded-md bg-[var(--accent-primary-solid)] px-3 py-1.5 text-xs font-medium text-white transition hover:opacity-90"
          >
            Gửi
          </button>
        </form>
      )}
    </div>
  );
}
