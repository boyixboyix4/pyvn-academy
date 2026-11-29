import { useState } from 'react';
import type { ThemeMode } from '../hooks/useTheme';
import { usePythonRunner } from '../hooks/usePythonRunner';
import { CodeEditor } from './CodeEditor';
import { TerminalPanel } from './TerminalPanel';

interface PlaygroundPreset {
  id: string;
  label: string;
  code: string;
}

const PRESETS: PlaygroundPreset[] = [
  {
    id: 'm01-l01',
    label: 'Bài mẫu M1-L1',
    code: `# Phiếu chào mừng Quán Cà Phê Sáng Việt (Python 3.14)
print("=== QUÁN CÀ PHÊ SÁNG VIỆT ===")
print("Cà phê sữa đá", 25000, "VNĐ", sep=" - ")
print("Tổng 2 ly:", 25000 * 2)
print("Phí giao hàng:", 0, "VNĐ")
print("Trạng thái:", end=" ")
print("Sẵn sàng phục vụ!")
`,
  },
  {
    id: 'input-vi',
    label: 'Test input() tiếng Việt',
    code: `# Kiểm thử 2 lệnh input() tiếng Việt UTF-8 liên tiếp
ten = input("Nhập tên của bạn: ")
que = input("Bạn đến từ đâu? ")
print(f"Xin chào {ten} đến từ {que}! Chúc bạn học Python thật vui!")
`,
  },
  {
    id: 'sleep',
    label: 'Test time.sleep()',
    code: `import time

print("Bắt đầu đếm ngược 3 giây...")
for giay in range(3, 0, -1):
    print(f"Còn {giay} giây...")
    time.sleep(1)
print("Hết giờ! Khởi chạy thành công!")
`,
  },
  {
    id: 'infinite-loop',
    label: 'Test vòng lặp vô hạn',
    code: `# Nhấn nút "Dừng" để kiểm tra cơ chế ngắt SIGINT + giới hạn 2.000 dòng
while True:
    print("spam")
`,
  },
];

export interface PlaygroundProps {
  theme?: ThemeMode;
}

export function Playground({ theme = 'dark' }: PlaygroundProps) {
  const [activePresetId, setActivePresetId] = useState<string>(
    PRESETS[0]?.id ?? 'm01-l01',
  );
  const [code, setCode] = useState<string>(PRESETS[0]?.code ?? '');
  const [preloadedStdinText, setPreloadedStdinText] = useState<string>(
    'Phát\nQuy Nhơn',
  );

  const runner = usePythonRunner();

  const handleRun = () => {
    if (runner.status !== 'ready' || runner.isRunning) return;
    const preloadedLines = preloadedStdinText
      .split(/\r?\n/)
      .filter((line) => line.length > 0);
    runner.runCode(code, preloadedLines);
  };

  const handleResetPreset = () => {
    const preset = PRESETS.find((p) => p.id === activePresetId) ?? PRESETS[0];
    if (preset) {
      setCode(preset.code);
    }
  };

  return (
    <section aria-label="Python 3.14 Playground" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Kịch bản mẫu:
          </span>
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setActivePresetId(preset.id);
                setCode(preset.code);
              }}
              disabled={runner.isRunning}
              className={`rounded-md border px-2.5 py-1 text-xs font-medium transition disabled:opacity-50 ${
                activePresetId === preset.id
                  ? 'border-[var(--accent-primary)]/50 bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="playground-reset-btn"
            onClick={handleResetPreset}
            disabled={runner.isRunning}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-40"
          >
            Khôi phục mã gốc
          </button>
          <button
            type="button"
            data-testid="run-button"
            title="Chạy mã Python (Ctrl + Enter)"
            onClick={handleRun}
            disabled={runner.status !== 'ready' || runner.isRunning}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-primary-solid)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>▶</span>
            <span>{runner.isRunning ? 'Đang chạy...' : 'Chạy thử (Ctrl+↵)'}</span>
          </button>
          <button
            type="button"
            data-testid="stop-button"
            onClick={runner.stopExecution}
            disabled={!runner.isRunning}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-35 ${
              runner.isRunning
                ? 'border-[var(--accent-danger-solid)] bg-[var(--accent-danger-solid)] text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
            }`}
          >
            Dừng
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2">
            <span className="font-mono text-xs font-semibold text-[var(--text-primary)]">
              main.py
            </span>
            <span className="text-xs text-[var(--text-secondary)]">
              CodeMirror 6 • Python 3.14
            </span>
          </div>
          <div className="h-[300px] flex-1 sm:h-[360px]">
            <CodeEditor
              value={code}
              onChange={setCode}
              onRunShortcut={handleRun}
              theme={theme}
            />
          </div>
        </div>

        <TerminalPanel
          status={runner.status}
          statusMessageVi={runner.statusMessageVi}
          pythonVersion={runner.pythonVersion}
          isRunning={runner.isRunning}
          waitingForInput={runner.waitingForInput}
          isCrossOriginIsolated={runner.isCrossOriginIsolated}
          outputs={runner.outputs}
          lastDurationMs={runner.lastDurationMs}
          preloadedStdinText={preloadedStdinText}
          onPreloadedStdinChange={setPreloadedStdinText}
          onSubmitStdin={runner.submitStdin}
          onClear={runner.clearOutput}
          onRestartWorker={runner.restartWorker}
        />
      </div>
    </section>
  );
}
