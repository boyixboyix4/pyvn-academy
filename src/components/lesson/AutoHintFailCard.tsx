import { useMemo } from 'react';
import type { LessonTestCase } from '../../types/lesson';
import {
  buildStdoutDiff,
  formatDiffDisplayText,
  type DiffCharSegment,
} from '../../utils/stdoutDiff';
import type { GradeResult, ViErrorInfo } from '../../workers/protocol';
import { HintTextBlock, RichTextInline } from '../common/RichMarkdown';
import { ViErrorCard } from './ViErrorCard';

export interface AutoHintFailCardProps {
  gradeResult: GradeResult;
  testCases: LessonTestCase[];
  hints: [string, string, string];
  failCount: number;
  unlockedHintLevel: number;
  onUnlockHintLevel3: () => void;
  onSaveErrorToNotes?: (error: ViErrorInfo) => void;
}

function renderDiffSegments(
  segments: DiffCharSegment[],
  variant: 'actual' | 'expected',
  highlightSpaces: boolean,
) {
  return segments.map((seg, idx) => {
    const text = formatDiffDisplayText(seg.text, highlightSpaces && seg.kind === 'changed');
    if (seg.kind === 'equal') {
      return <span key={idx}>{text}</span>;
    }
    return (
      <mark
        key={idx}
        className={`rounded px-0.5 font-semibold ${
          variant === 'actual'
            ? 'bg-[var(--accent-danger)]/25 text-[var(--accent-danger)]'
            : 'bg-[var(--accent-success)]/25 text-[var(--accent-success)]'
        }`}
      >
        {text}
      </mark>
    );
  });
}

export function AutoHintFailCard({
  gradeResult,
  testCases,
  hints,
  failCount,
  unlockedHintLevel,
  onUnlockHintLevel3,
  onSaveErrorToNotes,
}: AutoHintFailCardProps) {
  const firstFailed = useMemo(
    () => gradeResult.results.find((res) => !res.passed) ?? null,
    [gradeResult.results],
  );

  const matchedSpec = useMemo(
    () =>
      firstFailed
        ? testCases.find((tc) => tc.id === firstFailed.id) ?? null
        : null,
    [firstFailed, testCases],
  );

  const stdoutDiffRows = useMemo(() => {
    if (
      !firstFailed ||
      firstFailed.viError ||
      firstFailed.isHidden ||
      !matchedSpec?.expectedStdoutContains?.length
    ) {
      return [];
    }
    return buildStdoutDiff(
      firstFailed.actualStdout ?? '',
      matchedSpec.expectedStdoutContains,
    );
  }, [firstFailed, matchedSpec]);

  const autoHintLevelsToDisplay = useMemo(() => {
    const levels: number[] = [];
    if (unlockedHintLevel >= 1) levels.push(1);
    if (unlockedHintLevel >= 2) levels.push(2);
    if (unlockedHintLevel >= 3) levels.push(3);
    return levels;
  }, [unlockedHintLevel]);

  return (
    <div
      data-testid="auto-hint-fail-card"
      className="space-y-3 rounded-xl border border-[var(--accent-amber)]/55 bg-[var(--accent-amber-soft)]/35 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded bg-[var(--accent-amber)]/20 px-2 py-0.5 text-[11px] font-bold text-[var(--accent-amber)]">
            Chẩn đoán &amp; Gợi ý Sửa Lỗi
          </span>
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Lần thử chưa đạt #{Math.max(1, failCount)}
          </span>
        </div>
        <span className="rounded-full border border-[var(--accent-danger)]/40 bg-[var(--accent-danger-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--accent-danger)]">
          Đạt {gradeResult.passedCount}/{gradeResult.totalCount} kiểm thử
        </span>
      </div>

      {/* 1. Syntax/Runtime ViErrorCard */}
      {firstFailed?.viError && (
        <ViErrorCard
          error={firstFailed.viError}
          onSaveErrorToNotes={onSaveErrorToNotes}
        />
      )}

      {/* 2. AST Rules Failure */}
      {gradeResult.astErrors.length > 0 && (
        <div
          data-testid="auto-hint-ast-errors"
          className="rounded-lg border border-[var(--accent-danger)]/45 bg-[var(--bg-surface)] p-3 text-xs"
        >
          <p className="font-semibold text-[var(--accent-danger)]">
            Chưa đạt yêu cầu cấu trúc Python (AST):
          </p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[var(--text-primary)]">
            {gradeResult.astErrors.map((err, idx) => (
              <li key={idx}>
                <RichTextInline text={err} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 3. Line-by-line Stdout Diff for public failed test */}
      {firstFailed && !firstFailed.viError && (
        <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-semibold text-[var(--text-primary)]">
              Trọng tâm lỗi đầu tiên:{' '}
              <RichTextInline text={firstFailed.descriptionVi} />
            </p>
          </div>

          <p className="text-[var(--accent-danger)]">
            <RichTextInline text={firstFailed.messageVi} />
          </p>

          {stdoutDiffRows.length > 0 && (
            <div data-testid="auto-hint-stdout-diff" className="space-y-2 pt-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                So sánh từng dòng (ký tự lệch được tô nổi, khoảng trắng hiển thị là ·)
              </p>
              <div className="space-y-2">
                {stdoutDiffRows.map((row, rIdx) => {
                  const highlightSpaces = Boolean(
                    row.reasonVi?.includes('khoảng trắng'),
                  );
                  return (
                    <div
                      key={rIdx}
                      className={`rounded-lg border p-2.5 font-mono text-[11px] ${
                        row.matched
                          ? 'border-[var(--accent-success)]/35 bg-[var(--bg-canvas)]'
                          : 'border-[var(--accent-danger)]/40 bg-[var(--bg-canvas)]'
                      }`}
                    >
                      <div className="grid gap-1.5 sm:grid-cols-2">
                        <div>
                          <span className="mb-0.5 block font-sans text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                            Kết quả của bạn
                          </span>
                          {row.actualLine === null ? (
                            <span className="italic text-[var(--accent-danger)]">
                              (Không có dòng kết quả tương ứng)
                            </span>
                          ) : row.actualLine === '' ? (
                            <span className="italic text-[var(--accent-danger)]">
                              (Dòng trống)
                            </span>
                          ) : (
                            <div className="whitespace-pre-wrap break-words text-[var(--text-primary)]">
                              {renderDiffSegments(
                                row.actualSegments,
                                'actual',
                                highlightSpaces,
                              )}
                            </div>
                          )}
                        </div>
                        <div>
                          <span className="mb-0.5 block font-sans text-[10px] font-semibold uppercase text-[var(--text-muted)]">
                            Kết quả mong đợi
                          </span>
                          <div className="whitespace-pre-wrap break-words text-[var(--text-primary)]">
                            {renderDiffSegments(
                              row.expectedSegments,
                              'expected',
                              highlightSpaces,
                            )}
                          </div>
                        </div>
                      </div>
                      {row.reasonVi && (
                        <p className="mt-1.5 font-sans text-[11px] text-[var(--accent-amber)]">
                          ↳ {row.reasonVi}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 4. Auto-unlocked progressive hints (never reveals full solutionCode) */}
      {autoHintLevelsToDisplay.length > 0 && (
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-colab)]">
            Gợi ý tự động mở khóa ({Math.min(3, unlockedHintLevel)}/3)
          </p>
          {autoHintLevelsToDisplay.map((level) => {
            const label =
              level === 1
                ? 'Mức 1 — Hướng tư duy'
                : level === 2
                  ? 'Mức 2 — Cú pháp / Hàm cần dùng'
                  : 'Mức 3 — Khung điền khuyết (...)';
            return (
              <div
                key={level}
                data-testid={`auto-hint-unlocked-${level}`}
                className="space-y-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3"
              >
                <p className="text-xs font-semibold text-[var(--accent-colab)]">
                  {label}
                </p>
                <HintTextBlock text={hints[level - 1] ?? ''} />
              </div>
            );
          })}
        </div>
      )}

      {failCount >= 3 && unlockedHintLevel < 3 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--accent-colab)]/40 bg-[var(--bg-surface)] px-3 py-2 text-xs">
          <span className="text-[var(--text-secondary)]">
            Đã thử {failCount} lần — muốn xem khung điền khuyết <code className="font-mono">...</code> để tự hoàn thiện?
          </span>
          <button
            type="button"
            data-testid="auto-hint-unlock-level3-btn"
            onClick={onUnlockHintLevel3}
            className="rounded-md bg-[var(--accent-colab-solid)] px-3 py-1 font-semibold text-white transition hover:opacity-90"
          >
            Mở Gợi ý Mức 3 (Khung điền khuyết)
          </button>
        </div>
      )}
    </div>
  );
}
