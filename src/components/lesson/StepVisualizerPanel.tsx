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
      className="flex h-full min-h-[280px] flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3.5 py-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
          Theo dõi biến &amp; từng dòng (sys.settrace)
        </span>
        <button
          type="button"
          data-testid="run-trace-btn"
          disabled={!canTrace || isTracing}
          onClick={onRunTrace}
          className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-primary)] disabled:opacity-40"
        >
          {isTracing ? 'Đang phân tích...' : 'Phân tích từng bước'}
        </button>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-3.5">
        {!traceResult && !isTracing && (
          <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
            Nhấn <strong>Phân tích từng bước</strong> để theo dõi Python chạy
            qua từng dòng lệnh, xem giá trị biến thay đổi và ngăn xếp lời gọi
            hàm (tối đa 1.000 bước an toàn).
          </p>
        )}

        {traceResult?.error && <ViErrorCard error={traceResult.error} />}

        {traceResult?.truncated && (
          <div className="rounded-lg border border-[var(--accent-amber)]/45 bg-[var(--accent-amber-soft)] p-2.5 text-xs text-[var(--text-primary)]">
            Đã chạm giới hạn an toàn 1.000 bước theo dõi. Các bước sau được cắt
            để giữ giao diện mượt mà.
          </div>
        )}

        {currentStep && (
          <>
            <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-[var(--accent-primary)]">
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
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs text-[var(--text-primary)] disabled:opacity-35"
                  >
                    ← Lùi
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAutoPlaying((p) => !p)}
                    className="rounded border border-[var(--accent-primary)]/40 bg-[var(--accent-primary-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-primary)]"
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
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs text-[var(--text-primary)] disabled:opacity-35"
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
                className="w-full accent-[var(--accent-primary-solid)]"
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-code)] p-3">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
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
                            ? 'bg-[var(--accent-primary-soft)] font-semibold text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        <span className="w-6 shrink-0 text-right text-[var(--text-muted)]">
                          {lineNo}
                        </span>
                        <span className="whitespace-pre-wrap break-words">
                          {lineText || ' '}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Ngăn xếp lời gọi hàm (Call Stack)
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {currentStep.callStack.map((frame, i) => (
                      <span
                        key={`${frame}-${i}`}
                        className="rounded bg-[var(--accent-primary-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-primary)]"
                      >
                        {frame}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Biến cục bộ / toàn cục
                  </p>
                  {Object.keys(currentStep.locals).length === 0 ? (
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      Chưa có biến nào được gán ở bước này.
                    </p>
                  ) : (
                    <table className="mt-1.5 w-full font-mono text-xs">
                      <tbody>
                        {Object.entries(currentStep.locals).map(([k, v]) => (
                          <tr
                            key={k}
                            className="border-t border-[var(--border-subtle)]"
                          >
                            <td className="py-1 pr-2 font-semibold text-[var(--accent-success)]">
                              {k}
                            </td>
                            <td className="py-1 break-all text-[var(--text-primary)]">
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

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-inset)] p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Đầu ra stdout tích lũy đến bước {currentStep.step}
              </p>
              <pre className="mt-1.5 max-h-28 overflow-y-auto font-mono text-xs whitespace-pre-wrap text-[var(--text-primary)]">
                {currentStep.stdout || '(Chưa có nội dung in ra)'}
              </pre>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
