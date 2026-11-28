import { useState } from 'react';
import { m01L01IntroPrint } from '../content/modules/m01-basics';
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
    code: m01L01IntroPrint.codingChallenge.solutionCode,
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

export function Playground() {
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
    <section
      aria-label="Python 3.14 Playground"
      className="space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-3 sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-400">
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
              className="rounded-md border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-sky-500/60 hover:text-white disabled:opacity-50"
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
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-500/50 hover:text-amber-300 disabled:opacity-40"
          >
            Khôi phục mã gốc
          </button>
          <button
            type="button"
            data-testid="run-button"
            title="Chạy mã Python (Ctrl + Enter)"
            onClick={handleRun}
            disabled={runner.status !== 'ready' || runner.isRunning}
            className="rounded-lg bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {runner.isRunning ? 'Đang chạy...' : 'Chạy mã (Ctrl+↵)'}
          </button>
          <button
            type="button"
            data-testid="stop-button"
            onClick={runner.stopExecution}
            disabled={!runner.isRunning}
            className="rounded-lg bg-rose-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Dừng
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col rounded-xl border border-slate-800 bg-slate-900/80">
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
            <span className="font-mono text-xs font-semibold text-slate-300">
              main.py
            </span>
            <span className="text-xs text-slate-400">
              CodeMirror 6 • Python 3.14
            </span>
          </div>
          <div className="h-[280px] flex-1 sm:h-[340px]">
            <CodeEditor
              value={code}
              onChange={setCode}
              onRunShortcut={handleRun}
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
        />
      </div>
    </section>
  );
}
