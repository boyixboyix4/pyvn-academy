import type { QualityRubricScore } from '../../workers/protocol';
import { RichTextInline } from '../common/RichMarkdown';

export interface QualityScoreCardProps {
  rubricScore: QualityRubricScore | null;
  bestScore?: number;
  isReviewing: boolean;
  onOpenCodeDiff?: () => void;
  compact?: boolean;
}

export function QualityScoreCard({
  rubricScore,
  bestScore,
  isReviewing,
  onOpenCodeDiff,
  compact = false,
}: QualityScoreCardProps) {
  if (!isReviewing && !rubricScore) {
    return null;
  }

  const totalLabel = rubricScore
    ? `${Number.isInteger(rubricScore.total) ? rubricScore.total.toFixed(0) : rubricScore.total.toFixed(1)} / 10`
    : '...';

  const scoreTone =
    rubricScore && rubricScore.total >= 9
      ? 'text-[var(--accent-success)]'
      : rubricScore && rubricScore.total >= 7
        ? 'text-[var(--accent-colab)]'
        : 'text-[var(--accent-amber)]';

  return (
    <section
      data-testid="quality-score-card"
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] ${
        compact ? 'space-y-2.5 p-3' : 'space-y-3 p-4'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-xs font-semibold text-[var(--text-primary)]">
              Chấm điểm chất lượng code 4 chiều
            </h4>
            {typeof bestScore === 'number' && (
              <span
                data-testid="quality-best-score-badge"
                className="rounded-md bg-[var(--inline-code-bg)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
              >
                Cao nhất: {Number.isInteger(bestScore) ? bestScore.toFixed(0) : bestScore.toFixed(1)}/10
              </span>
            )}
          </div>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Phân tích AST hoàn toàn trên trình duyệt (Chính xác 4 · Logic 3 · Code sạch 2 · UX 1)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            data-testid="quality-total-score"
            className={`font-mono text-lg font-bold tracking-tight ${scoreTone}`}
          >
            {totalLabel}
          </span>
          {onOpenCodeDiff && (
            <button
              type="button"
              data-testid="quality-open-diff-btn"
              onClick={onOpenCodeDiff}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
            >
              So sánh Code Diff
            </button>
          )}
        </div>
      </div>

      {isReviewing ? (
        <p className="text-xs text-[var(--text-secondary)]">
          Đang chấm điểm AST 4 chiều...
        </p>
      ) : rubricScore ? (
        <>
          <div className="grid gap-2 sm:grid-cols-2">
            {rubricScore.dimensions.map((dim) => {
              const pct =
                dim.maxScore > 0
                  ? Math.min(100, Math.round((dim.score / dim.maxScore) * 100))
                  : 0;
              const isFull = dim.score >= dim.maxScore;

              return (
                <div
                  key={dim.id}
                  data-testid={`rubric-dim-${dim.id}`}
                  className="space-y-1 rounded-lg bg-[var(--doc-code-bg)] px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[var(--text-primary)]">
                      {dim.labelVi}
                    </span>
                    <span
                      className={`font-mono font-semibold ${
                        isFull
                          ? 'text-[var(--accent-success)]'
                          : 'text-[var(--accent-colab)]'
                      }`}
                    >
                      {dim.score}/{dim.maxScore}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-canvas)]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isFull
                          ? 'bg-[var(--accent-success)]'
                          : 'bg-[var(--accent-colab)]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
                    {dim.summaryVi}
                  </p>
                </div>
              );
            })}
          </div>

          {rubricScore.actionableTipsVi.length > 0 ? (
            <div className="border-t border-[var(--doc-divider)] pt-2.5 text-xs">
              <p className="font-medium text-[var(--text-primary)]">
                Gợi ý tối ưu lên 10/10:
              </p>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
                {rubricScore.actionableTipsVi.map((tip, idx) => (
                  <li key={idx}>
                    <RichTextInline text={tip} />
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="border-t border-[var(--doc-divider)] pt-2 text-xs font-medium text-[var(--accent-success)]">
              ✔ Tuyệt đối 10/10 — Code chính xác, gọn gàng và chuẩn phong cách Python!
            </p>
          )}
        </>
      ) : null}
    </section>
  );
}
