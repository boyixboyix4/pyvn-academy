import type { LessonTestCase } from '../../types/lesson';
import type { GradeResult } from '../../workers/protocol';

export interface TestResultsPanelProps {
  testCases: LessonTestCase[];
  gradeResult: GradeResult | null;
  isGrading: boolean;
}

export function TestResultsPanel({
  testCases,
  gradeResult,
  isGrading,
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
      className="space-y-3 rounded-xl border border-slate-800 bg-slate-950/60 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
          Bộ kiểm thử tự động ({publicTests.length} công khai /{' '}
          {hiddenTests.length} ẩn)
        </h4>
        {isGrading && (
          <span className="text-xs text-sky-300">Đang chấm bài...</span>
        )}
        {gradeResult && !isGrading && (
          <span
            data-testid="grade-summary-badge"
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
              gradeResult.passed
                ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/40'
                : 'bg-rose-500/15 text-rose-300 ring-rose-500/40'
            }`}
          >
            {gradeResult.passed
              ? `Hoàn thành (${gradeResult.passedCount}/${gradeResult.totalCount})`
              : `Chưa đạt (${gradeResult.passedCount}/${gradeResult.totalCount})`}
          </span>
        )}
      </div>

      {gradeResult && gradeResult.astErrors.length > 0 && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-200">
          <p className="font-semibold">Yêu cầu cấu trúc mã (AST):</p>
          <ul className="mt-1 list-disc space-y-1 pl-4">
            {gradeResult.astErrors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-2">
        {publicTests.map((tc) => {
          const outcome = resultMap.get(tc.id);
          const statusStyle = !outcome
            ? 'border-slate-800 bg-slate-900/60'
            : outcome.passed
              ? 'border-emerald-500/40 bg-emerald-500/10'
              : 'border-rose-500/40 bg-rose-500/10';
          const icon = !outcome ? '○' : outcome.passed ? '✔' : '✘';
          const iconColor = !outcome
            ? 'text-slate-500'
            : outcome.passed
              ? 'text-emerald-400'
              : 'text-rose-400';

          return (
            <div
              key={tc.id}
              data-testid={`test-case-${tc.id}`}
              className={`rounded-lg border p-2.5 text-xs ${statusStyle}`}
            >
              <div className="flex items-start gap-2">
                <span className={`font-bold ${iconColor}`}>{icon}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-200">
                    {tc.descriptionVi}
                  </p>
                  {outcome && !outcome.passed && (
                    <p className="mt-1 text-rose-300">{outcome.messageVi}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {hiddenTests.length > 0 && (
          <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-2.5 text-xs text-slate-400">
            <span className="font-medium text-slate-300">
              Kiểm thử ẩn ({hiddenTests.length}):
            </span>{' '}
            {gradeResult
              ? `Đạt ${hiddenPassedCount}/${hiddenTests.length} kiểm thử ẩn.`
              : 'Sẽ tự động chạy khi bạn bấm "Chấm bài".'}
          </div>
        )}
      </div>

      {gradeResult && gradeResult.pep8Warnings.length > 0 && (
        <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 p-3 text-xs text-sky-200">
          <p className="font-semibold">Góp ý mã sạch (PEP 8):</p>
          <ul className="mt-1 list-disc space-y-1 pl-4">
            {gradeResult.pep8Warnings.map((warn, idx) => (
              <li key={idx}>{warn}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
