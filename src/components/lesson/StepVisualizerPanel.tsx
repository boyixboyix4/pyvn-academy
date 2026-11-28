import { useEffect, useState } from 'react';
import type { TraceResult } from '../../workers/protocol';
import { ViErrorCard } from './ViErrorCard';

export interface StepVisualizerPanelProps {
  sourceCode: string;
  traceResult: TraceResult | null;
  isTracing: boolean;
  onRunTrace: () => void;
  canTrace: boolean;
}

export function StepVisualizerPanel({
  sourceCode,
  traceResult,
  isTracing,
  onRunTrace,
  canTrace,
}: StepVisualizerPanelProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const steps = traceResult?.steps ?? [];
  const clampedIndex = Math.min(stepIndex, Math.max(0, steps.length - 1));
  const currentStep = steps[clampedIndex];

  useEffect(() => {
    setStepIndex(0);
    setIsAutoPlaying(false);
  }, [traceResult]);

  useEffect(() => {
    if (!isAutoPlaying || steps.length === 0) return;
    if (clampedIndex >= steps.length - 1) {
      setIsAutoPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, 550);
    return () => window.clearTimeout(timer);
  }, [clampedIndex, isAutoPlaying, steps.length]);

  const codeLines = sourceCode.split(/\r?\n/);

  return (
    <div
      data-testid="step-visualizer"
      className="flex h-full min-h-[320px] flex-col rounded-xl border border-slate-800 bg-slate-900/80"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
          Xem máy tính chạy từng dòng (sys.settrace)
        </span>
        <button
          type="button"
          data-testid="run-trace-btn"
          disabled={!canTrace || isTracing}
          onClick={onRunTrace}
          className="rounded-md bg-violet-600 px-3 py-1 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:opacity-40"
        >
          {isTracing ? 'Đang phân tích...' : 'Phân tích từng bước'}
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {!traceResult && !isTracing && (
          <p className="text-xs leading-relaxed text-slate-400">
            Nhấn <strong>Phân tích từng bước</strong> để theo dõi Python chạy
            qua từng dòng lệnh, xem giá trị biến thay đổi và ngăn xếp lời gọi
            hàm (tối đa 1.000 bước an toàn).
          </p>
        )}

        {traceResult?.error && <ViErrorCard error={traceResult.error} />}

        {traceResult?.truncated && (
          <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-2.5 text-xs text-amber-200">
            Đã chạm giới hạn an toàn 1.000 bước theo dõi. Các bước sau được cắt
            để giữ giao diện mượt mà.
          </div>
        )}

        {currentStep && (
          <>
            <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-950/80 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-violet-300">
                  Bước {currentStep.step} / {steps.length} • Dòng{' '}
                  {currentStep.line} ({currentStep.event})
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={clampedIndex === 0}
                    onClick={() => {
                      setIsAutoPlaying(false);
                      setStepIndex((prev) => Math.max(0, prev - 1));
                    }}
                    className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-xs text-slate-200 disabled:opacity-35"
                  >
                    ← Lùi
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAutoPlaying((p) => !p)}
                    className="rounded border border-violet-500/40 bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-200"
                  >
                    {isAutoPlaying ? 'Tạm dừng' : 'Tự chạy'}
                  </button>
                  <button
                    type="button"
                    disabled={clampedIndex >= steps.length - 1}
                    onClick={() => {
                      setIsAutoPlaying(false);
                      setStepIndex((prev) =>
                        Math.min(steps.length - 1, prev + 1),
                      );
                    }}
                    className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-xs text-slate-200 disabled:opacity-35"
                  >
                    Tiến →
                  </button>
                </div>
              </div>

              <input
                type="range"
                aria-label="Thanh trượt bước thực thi"
                data-testid="trace-slider"
                min={0}
                max={Math.max(0, steps.length - 1)}
                value={clampedIndex}
                onChange={(e) => {
                  setIsAutoPlaying(false);
                  setStepIndex(Number(e.target.value));
                }}
                className="w-full accent-violet-500"
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Dòng đang thực thi
                </p>
                <div className="max-h-44 overflow-y-auto font-mono text-xs">
                  {codeLines.map((lineText, idx) => {
                    const lineNo = idx + 1;
                    const isCurrent = lineNo === currentStep.line;
                    return (
                      <div
                        key={lineNo}
                        className={`flex gap-2 rounded px-1.5 py-0.5 ${
                          isCurrent
                            ? 'bg-violet-500/25 text-white font-semibold'
                            : 'text-slate-400'
                        }`}
                      >
                        <span className="w-6 shrink-0 text-right text-slate-600">
                          {lineNo}
                        </span>
                        <span className="whitespace-pre">{lineText || ' '}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Ngăn xếp lời gọi hàm (Call Stack)
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {currentStep.callStack.map((frame, i) => (
                      <span
                        key={`${frame}-${i}`}
                        className="rounded bg-sky-500/15 px-2 py-0.5 font-mono text-[11px] text-sky-300 ring-1 ring-sky-500/30"
                      >
                        {frame}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Biến cục bộ / toàn cục
                  </p>
                  {Object.keys(currentStep.locals).length === 0 ? (
                    <p className="mt-1 text-xs text-slate-500">
                      Chưa có biến nào được gán ở bước này.
                    </p>
                  ) : (
                    <table className="mt-1.5 w-full font-mono text-xs">
                      <tbody>
                        {Object.entries(currentStep.locals).map(([k, v]) => (
                          <tr key={k} className="border-t border-slate-800/80">
                            <td className="py-1 pr-2 font-semibold text-emerald-300">
                              {k}
                            </td>
                            <td className="py-1 text-slate-200 break-all">
                              {v}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Đầu ra stdout tích lũy đến bước {currentStep.step}
              </p>
              <pre className="mt-1.5 max-h-28 overflow-y-auto font-mono text-xs whitespace-pre-wrap text-slate-200">
                {currentStep.stdout || '(Chưa có nội dung in ra)'}
              </pre>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
