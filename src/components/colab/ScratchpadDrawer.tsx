import { useEffect, useState } from 'react';
import type { ThemeMode } from '../../hooks/useTheme';
import { usePythonRunner } from '../../hooks/usePythonRunner';
import { CodeEditor } from '../CodeEditor';

const SCRATCHPAD_STORAGE_KEY = 'pyvn-academy-scratchpad-code';
const DEFAULT_SCRATCHPAD_CODE = `# Nháp code nhanh (Scratchpad)
# Thử nghiệm Python 3.14 tự do mà không ảnh hưởng main.py của bài học
ten = "PyVN"
print(f"Xin chào từ {ten} Scratchpad!")
`;

export interface ScratchpadDrawerProps {
  isOpen: boolean;
  theme: ThemeMode;
  onClose: () => void;
}

function ScratchpadInner({
  theme,
  onClose,
}: {
  theme: ThemeMode;
  onClose: () => void;
}) {
  const [code, setCode] = useState<string>(() => {
    try {
      return (
        window.localStorage.getItem(SCRATCHPAD_STORAGE_KEY) ??
        DEFAULT_SCRATCHPAD_CODE
      );
    } catch {
      return DEFAULT_SCRATCHPAD_CODE;
    }
  });
  const [stdinDraft, setStdinDraft] = useState('');
  const runner = usePythonRunner();

  useEffect(() => {
    try {
      window.localStorage.setItem(SCRATCHPAD_STORAGE_KEY, code);
    } catch {
      // Ignore storage errors
    }
  }, [code]);

  const handleRun = () => {
    if (runner.status !== 'ready' || runner.isRunning) return;
    runner.runCode(code);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3.5 py-2.5">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-primary)]">
            Nháp code nhanh (Scratchpad)
          </h2>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Tách biệt hoàn toàn khỏi bài học hiện tại
          </p>
        </div>
        <button
          type="button"
          aria-label="Đóng Scratchpad"
          onClick={onClose}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
        >
          ×
        </button>
      </div>

      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRun}
            disabled={runner.status !== 'ready' || runner.isRunning}
            title="Chạy nháp (Ctrl+Enter)"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs text-[var(--text-primary)] transition hover:border-[var(--accent-colab)] hover:text-[var(--accent-colab)] disabled:opacity-40"
          >
            ▶
          </button>
          <span className="text-xs text-[var(--text-secondary)]">
            {runner.isRunning
              ? 'Đang chạy...'
              : runner.status === 'ready'
                ? 'Sẵn sàng'
                : runner.statusMessageVi}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {runner.status === 'error' && (
            <button
              type="button"
              onClick={runner.restartWorker}
              className="rounded-md bg-[var(--accent-danger-solid)] px-2 py-1 text-[11px] font-semibold text-white hover:opacity-90"
            >
              Khởi động lại
            </button>
          )}
          <button
            type="button"
            onClick={runner.stopExecution}
            disabled={!runner.isRunning}
            className={`rounded-md border px-2 py-1 text-xs font-medium transition disabled:opacity-35 ${
              runner.isRunning
                ? 'border-[var(--accent-danger-solid)] bg-[var(--accent-danger-solid)] text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            Dừng
          </button>
          <button
            type="button"
            onClick={runner.clearOutput}
            className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Xóa
          </button>
        </div>
      </div>

      <div className="h-[240px] shrink-0 border-b border-[var(--border-subtle)]">
        <CodeEditor
          value={code}
          onChange={setCode}
          onRunShortcut={handleRun}
          theme={theme}
        />
      </div>

      <div className="flex-1 overflow-y-auto bg-[var(--bg-inset)] p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap">
        {runner.outputs.length === 0 ? (
          <p className="text-[var(--text-muted)]">
            Nhấn nút ▶ để chạy thử nhanh đoạn mã Python bất kỳ.
          </p>
        ) : (
          runner.outputs.map((entry, idx) => (
            <span
              key={idx}
              className={
                entry.stream === 'stderr'
                  ? 'text-[var(--accent-danger)]'
                  : entry.stream === 'stdin'
                    ? 'font-semibold text-[var(--accent-success)]'
                    : entry.stream === 'system'
                      ? 'italic text-[var(--accent-amber)]'
                      : 'text-[var(--text-primary)]'
              }
            >
              {entry.text}
            </span>
          ))
        )}
      </div>

      {runner.waitingForInput && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runner.submitStdin(stdinDraft);
            setStdinDraft('');
          }}
          className="flex items-center gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5"
        >
          <input
            type="text"
            value={stdinDraft}
            onChange={(e) => setStdinDraft(e.target.value)}
            placeholder="Nhập input()..."
            className="flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-[var(--accent-primary-solid)] px-2.5 py-1 text-xs font-medium text-white"
          >
            Gửi
          </button>
        </form>
      )}
    </div>
  );
}

export function ScratchpadDrawer({
  isOpen,
  theme,
  onClose,
}: ScratchpadDrawerProps) {
  const [hasMountedOnce, setHasMountedOnce] = useState(isOpen);

  useEffect(() => {
    if (isOpen) {
      setHasMountedOnce(true);
    }
  }, [isOpen]);

  if (!hasMountedOnce) return null;

  return (
    <aside
      data-testid="scratchpad-drawer"
      aria-label="Ngăn nháp code nhanh Scratchpad"
      className={`fixed bottom-12 right-0 top-12 z-40 w-[420px] max-w-[94vw] border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl transition-transform duration-200 md:bottom-0 ${
        isOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full'
      }`}
      aria-hidden={!isOpen}
    >
      <ScratchpadInner theme={theme} onClose={onClose} />
    </aside>
  );
}
