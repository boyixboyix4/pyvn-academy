import { useEffect, useRef, useState, type FormEvent } from 'react';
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
}: TerminalPanelProps) {
  const [stdinDraft, setStdinDraft] = useState('');
  const outputContainerRef = useRef<HTMLDivElement | null>(null);
  const stdinInputRef = useRef<HTMLInputElement | null>(null);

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
      ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/40'
      : status === 'error'
        ? 'bg-rose-500/15 text-rose-300 ring-rose-500/40'
        : 'bg-sky-500/15 text-sky-300 ring-sky-500/40';

  return (
    <div className="flex h-full min-h-[340px] flex-col rounded-xl border border-slate-800 bg-slate-900/80">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Terminal đầu ra
          </span>
          <span
            data-testid="pyodide-status"
            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${statusBadgeClass}`}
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
            <span className="text-xs text-slate-400">
              {lastDurationMs} ms
            </span>
          )}
          <button
            type="button"
            onClick={onClear}
            className="rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
          >
            Xóa màn hình
          </button>
        </div>
      </div>

      {!isCrossOriginIsolated && (
        <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-200">
          <p className="font-medium">
            Chế độ dự phòng stdin (trình duyệt chưa bật Cross-Origin Isolation)
          </p>
          <p className="mt-1 text-amber-200/80">
            Nhập sẵn mỗi dòng cho từng lệnh <code>input()</code> trước khi bấm
            Chạy mã:
          </p>
          <textarea
            aria-label="Dữ liệu đầu vào stdin chuẩn bị sẵn"
            value={preloadedStdinText}
            onChange={(e) => onPreloadedStdinChange(e.target.value)}
            rows={2}
            placeholder={'Ví dụ:\nPhát\nQuy Nhơn'}
            className="mt-2 w-full rounded-md border border-amber-500/40 bg-slate-950 px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
          />
        </div>
      )}

      <div
        ref={outputContainerRef}
        data-testid="terminal-output"
        className="max-h-[380px] flex-1 overflow-y-auto p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap"
      >
        {outputs.length === 0 ? (
          <p className="text-slate-500">
            {status === 'loading'
              ? statusMessageVi
              : 'Nhấn "Chạy mã" để thực thi chương trình Python của bạn.'}
          </p>
        ) : (
          outputs.map((entry, idx) => {
            const colorClass =
              entry.stream === 'stderr'
                ? 'text-rose-400'
                : entry.stream === 'stdin'
                  ? 'text-emerald-300 font-semibold'
                  : entry.stream === 'system'
                    ? 'text-amber-300 italic'
                    : 'text-slate-100';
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
          className="flex items-center gap-2 border-t border-emerald-500/40 bg-slate-950 px-3 py-2.5"
        >
          <span className="font-mono text-xs font-semibold text-emerald-400">
            input() &gt;
          </span>
          <input
            ref={stdinInputRef}
            data-testid="stdin-input"
            type="text"
            value={stdinDraft}
            onChange={(e) => setStdinDraft(e.target.value)}
            placeholder="Nhập dữ liệu tiếng Việt rồi nhấn Enter..."
            className="flex-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-sm text-white placeholder-slate-500 focus:border-emerald-400 focus:outline-none"
          />
          <button
            type="submit"
            data-testid="stdin-submit"
            className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
          >
            Gửi
          </button>
        </form>
      )}
    </div>
  );
}
