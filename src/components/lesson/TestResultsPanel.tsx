import type { LessonTestCase } from '../../types/lesson';
import type { GradeResult } from '../../workers/protocol';
import { RichTextInline } from '../common/RichMarkdown';

export interface TestResultsPanelProps {
  testCases: LessonTestCase[];
  gradeResult: GradeResult | null;
  isGrading: boolean;
  codingPassed?: boolean;
  unlockedHintLevel?: number;
  onOpenCodeDiff?: () => void;
  onRequestEarlyUnlockDiff?: () => void;
}

export function TestResultsPanel({
  testCases,
  gradeResult,
  isGrading,
  codingPassed = false,
  unlockedHintLevel = 0,
  onOpenCodeDiff,
  onRequestEarlyUnlockDiff,
}: TestResultsPanelProps) {
  const publicTests = testCases.filter((tc) => !tc.isHidden);
  const hiddenTests = testCases.filter((tc) => tc.isHidden);
  const resultMap = new Map(
    (gradeResult?.results ?? []).map((res) => [res.id, res]),
  );

  const hiddenPassedCount = hiddenTests.filter(
    (tc) => resultMap.get(tc.id)?.passed === true,
  ).length;

  return (
    <div
      data-testid="test-results-panel"
      className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Bộ kiểm thử tự động ({publicTests.length} công khai /{' '}
          {hiddenTests.length} ẩn)
        </h4>
        {isGrading && (
          <span className="text-xs text-[var(--accent-primary)]">
            Đang chấm bài...
          </span>
        )}
        {gradeResult && !isGrading && (
          <span
            data-testid="grade-summary-badge"
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              gradeResult.passed
                ? 'bg-[var(--accent-success-soft)] text-[var(--accent-success)]'
                : 'bg-[var(--accent-danger-soft)] text-[var(--accent-danger)]'
            }`}
          >
            {gradeResult.passed
              ? `Hoàn thành (${gradeResult.passedCount}/${gradeResult.totalCount})`
              : `Chưa đạt (${gradeResult.passedCount}/${gradeResult.totalCount})`}
          </span>
        )}
      </div>

      {gradeResult && gradeResult.astErrors.length > 0 && (
        <div className="rounded-lg border border-[var(--accent-danger)]/40 bg-[var(--accent-danger-soft)] p-3 text-xs text-[var(--text-primary)]">
          <p className="font-semibold text-[var(--accent-danger)]">
            Yêu cầu cấu trúc mã (AST):
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-4">
            {gradeResult.astErrors.map((err, idx) => (
              <li key={idx}>
                <RichTextInline text={err} />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-2">
        {publicTests.map((tc) => {
          const outcome = resultMap.get(tc.id);
          const statusStyle = !outcome
            ? 'border-[var(--border-subtle)] bg-[var(--bg-canvas)]'
            : outcome.passed
              ? 'border-[var(--accent-success)]/45 bg-[var(--accent-success-soft)]'
              : 'border-[var(--accent-danger)]/45 bg-[var(--accent-danger-soft)]';
          const icon = !outcome ? '○' : outcome.passed ? '✔' : '✘';
          const iconColor = !outcome
            ? 'text-[var(--text-muted)]'
            : outcome.passed
              ? 'text-[var(--accent-success)]'
              : 'text-[var(--accent-danger)]';

          return (
            <div
              key={tc.id}
              data-testid={`test-case-${tc.id}`}
              className={`rounded-lg border p-2.5 text-xs ${statusStyle}`}
            >
              <div className="flex items-start gap-2">
                <span className={`font-bold ${iconColor}`}>{icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[var(--text-primary)]">
                    <RichTextInline text={tc.descriptionVi} />
                  </p>
                  {outcome && !outcome.passed && (
                    <p className="mt-1 text-[var(--accent-danger)]">
                      <RichTextInline text={outcome.messageVi} />
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {hiddenTests.length > 0 && (
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs text-[var(--text-secondary)]">
            <span className="font-medium text-[var(--text-primary)]">
              Kiểm thử ẩn ({hiddenTests.length}):
            </span>{' '}
            {gradeResult
              ? `Đạt ${hiddenPassedCount}/${hiddenTests.length} kiểm thử ẩn.`
              : 'Sẽ tự động chạy khi bạn bấm "Chấm bài".'}
          </div>
        )}
      </div>

      {gradeResult && gradeResult.pep8Warnings.length > 0 && (
        <div className="rounded-lg border border-[var(--accent-primary)]/35 bg-[var(--accent-primary-soft)] p-3 text-xs text-[var(--text-primary)]">
          <p className="font-semibold text-[var(--accent-primary)]">
            Góp ý mã sạch (PEP 8):
          </p>
          <ul className="mt-1 list-disc space-y-1 pl-4">
            {gradeResult.pep8Warnings.map((warn, idx) => (
              <li key={idx}>
                <RichTextInline text={warn} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {(onOpenCodeDiff || onRequestEarlyUnlockDiff) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3 text-xs">
          {codingPassed && onOpenCodeDiff ? (
            <>
              <span className="text-[11px] text-[var(--accent-success)]">
                Đã mở khóa đối chiếu lời giải &amp; phân tích AST Pythonic
              </span>
              <button
                type="button"
                data-testid="open-code-diff-btn"
                onClick={onOpenCodeDiff}
                className="rounded-lg bg-[var(--accent-colab-solid)] px-3 py-1.5 font-semibold text-white transition hover:opacity-90"
              >
                So sánh lời giải (Code Diff)
              </button>
            </>
          ) : unlockedHintLevel >= 3 && onRequestEarlyUnlockDiff ? (
            <>
              <span className="text-[11px] text-[var(--text-secondary)]">
                Bạn đã mở đủ 3 nấc gợi ý cho bài này.
              </span>
              <button
                type="button"
                data-testid="early-unlock-diff-btn"
                onClick={onRequestEarlyUnlockDiff}
                className="rounded-lg border border-[var(--accent-amber)]/55 bg-[var(--accent-amber-soft)] px-3 py-1.5 font-semibold text-[var(--accent-amber)] transition hover:opacity-90"
              >
                Mở sớm lời giải
              </button>
            </>
          ) : (
            <span className="text-[11px] text-[var(--text-muted)]">
              🔒 So sánh lời giải sẽ tự mở khóa khi bạn đạt Pass 100% (hoặc sau khi mở đủ 3 nấc gợi ý).
            </span>
          )}
        </div>
      )}
    </div>
  );
}
