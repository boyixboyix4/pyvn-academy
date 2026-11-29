import { useEffect, useState } from 'react';
import type { GuidedStepSpec } from '../../types/lesson';
import type { GradeResult, ViErrorInfo } from '../../workers/protocol';
import {
  HintTextBlock,
  RichMarkdown,
  RichTextInline,
} from '../common/RichMarkdown';
import { ViErrorCard } from './ViErrorCard';

export interface GuidedStepsPanelProps {
  lessonId: string;
  steps: GuidedStepSpec[];
  activeStepIndex: number;
  completedStepIds: string[];
  highlightLine: number | null;
  canGrade: boolean;
  isGrading: boolean;
  isLessonPassed: boolean;
  stepGradeResult: GradeResult | null;
  onSelectStep: (index: number) => void;
  onCheckStep: () => void;
  onNextStep: () => void;
  onResetStepScaffold: () => void;
  onSaveErrorToNotes?: (error: ViErrorInfo) => void;
  onSwitchToFullMode?: () => void;
}

export function GuidedStepsPanel({
  lessonId,
  steps,
  activeStepIndex,
  completedStepIds,
  highlightLine,
  canGrade,
  isGrading,
  isLessonPassed,
  stepGradeResult,
  onSelectStep,
  onCheckStep,
  onNextStep,
  onResetStepScaffold,
  onSaveErrorToNotes,
  onSwitchToFullMode,
}: GuidedStepsPanelProps) {
  const [hintExpanded, setHintExpanded] = useState(false);

  const safeIndex = Math.min(Math.max(0, activeStepIndex), steps.length - 1);
  const activeStep = steps[safeIndex];

  useEffect(() => {
    setHintExpanded(false);
  }, [lessonId, safeIndex]);

  useEffect(() => {
    if (stepGradeResult && !stepGradeResult.passed) {
      setHintExpanded(true);
    }
  }, [stepGradeResult]);

  if (!activeStep) return null;

  const completedSet = new Set(completedStepIds);
  const completedCount = steps.filter((s) => completedSet.has(s.id)).length;
  const highestSequentialUnlocked = steps.reduce((acc, _s, idx) => {
    if (idx === 0) return 0;
    const prev = steps[idx - 1];
    return prev && completedSet.has(prev.id) ? idx : acc;
  }, 0);

  const isCurrentStepPassed =
    Boolean(stepGradeResult?.passed) || completedSet.has(activeStep.id);
  const isLastStep = safeIndex === steps.length - 1;
  const firstFailed = stepGradeResult?.results.find((r) => !r.passed) ?? null;

  return (
    <div data-testid="guided-steps-panel" className="space-y-4">
      {/* Progress Bar + Interactive Stepper */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-[var(--accent-colab-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--accent-colab)]">
              Lộ trình Từng bước • freeCodeCamp Style
            </span>
            <span className="font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
              {completedCount}/{steps.length} bước
            </span>
          </div>

          {highlightLine !== null && (
            <span
              data-testid="guided-focus-line-badge"
              className="rounded-full border border-[var(--accent-colab)]/45 bg-[var(--accent-colab-soft)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-colab)]"
            >
              Đang tô sáng Dòng {highlightLine}
            </span>
          )}
        </div>

        {/* Stepper Pills */}
        <div
          className="mt-3 flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Các bước thực hành nối tiếp"
        >
          {steps.map((step, idx) => {
            const done = completedSet.has(step.id);
            const active = idx === safeIndex;
            const unlocked =
              done || idx <= highestSequentialUnlocked || idx <= safeIndex;

            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`guided-stepper-${idx + 1}`}
                disabled={!unlocked}
                title={
                  unlocked
                    ? `Bước ${idx + 1}: ${step.titleVi}`
                    : `Hoàn thành Bước ${idx} để mở khóa`
                }
                onClick={() => onSelectStep(idx)}
                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                  active
                    ? 'border-[var(--accent-colab)] bg-[var(--accent-colab-soft)] text-[var(--accent-colab)] ring-1 ring-[var(--accent-colab)]/40'
                    : done
                      ? 'border-[var(--accent-success)]/45 bg-[var(--accent-success-soft)] text-[var(--accent-success)] hover:opacity-90'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span>{done ? '✔' : idx + 1}</span>
                <span className="hidden sm:inline">Bước {idx + 1}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Micro-Step Card */}
      <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-bold text-[var(--text-primary)]">
            Bước {safeIndex + 1}/{steps.length}: {activeStep.titleVi}
          </h4>
          {isCurrentStepPassed && (
            <span className="rounded-full bg-[var(--accent-success-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-success)]">
              ✔ Đã vượt qua
            </span>
          )}
        </div>

        <RichMarkdown content={activeStep.instructionVi} compact />

        {activeStep.syntaxTipVi && (
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs text-[var(--text-secondary)]">
            <span className="mr-1.5 font-semibold text-[var(--accent-colab)]">
              Cú pháp:
            </span>
            <RichTextInline text={activeStep.syntaxTipVi} />
          </div>
        )}

        {/* Action Row */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            data-testid="guided-check-step-btn"
            disabled={!canGrade || isGrading}
            onClick={onCheckStep}
            className="rounded-lg bg-[var(--accent-success-solid)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {isGrading ? 'Đang kiểm tra...' : `Kiểm tra Bước ${safeIndex + 1}`}
          </button>

          <button
            type="button"
            data-testid="guided-hint-btn"
            onClick={() => setHintExpanded((prev) => !prev)}
            className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium text-[var(--accent-colab)] transition hover:border-[var(--accent-colab)]"
          >
            {hintExpanded ? 'Ẩn gợi ý bước' : 'Gợi ý bước này'}
          </button>

          <button
            type="button"
            data-testid="guided-reset-step-btn"
            onClick={onResetStepScaffold}
            title="Chèn lại dòng chú thích khung của bước hiện tại nếu bạn lỡ xóa mất"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            Chèn lại khung bước
          </button>
        </div>

        {hintExpanded && (
          <div
            data-testid="guided-step-hint-box"
            className="rounded-lg border border-[var(--accent-colab)]/40 bg-[var(--bg-canvas)] p-3"
          >
            <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-colab)]">
              Gợi ý cho Bước {safeIndex + 1}
            </p>
            <HintTextBlock text={activeStep.hintVi} />
          </div>
        )}
      </div>

      {/* Fail Feedback (compact, step-focused) */}
      {stepGradeResult && !stepGradeResult.passed && !isGrading && (
        <div
          data-testid="guided-step-fail-card"
          className="space-y-2.5 rounded-xl border border-[var(--accent-amber)]/55 bg-[var(--accent-amber-soft)]/35 p-4 text-xs"
        >
          <p className="font-bold text-[var(--accent-amber)]">
            Bước {safeIndex + 1} chưa đạt — xem gợi ý sửa nhanh:
          </p>

          {firstFailed?.viError && (
            <ViErrorCard
              error={firstFailed.viError}
              onSaveErrorToNotes={onSaveErrorToNotes}
            />
          )}

          {stepGradeResult.astErrors.length > 0 && (
            <ul className="list-disc space-y-1 pl-4 text-[var(--accent-danger)]">
              {stepGradeResult.astErrors.map((err, idx) => (
                <li key={idx}>
                  <RichTextInline text={err} />
                </li>
              ))}
            </ul>
          )}

          {firstFailed && !firstFailed.viError && (
            <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-[var(--accent-danger)]">
              <RichTextInline text={firstFailed.messageVi} />
            </p>
          )}
        </div>
      )}

      {/* Pass Banner + Next Step CTA */}
      {isCurrentStepPassed && (
        <div
          data-testid="guided-step-passed-banner"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--accent-success)]/55 bg-[var(--accent-success-soft)] p-4 text-xs"
        >
          <div className="space-y-0.5">
            <p className="font-bold text-[var(--accent-success)]">
              {isLastStep
                ? isLessonPassed
                  ? `🎉 Xuất sắc! Bạn đã hoàn thành trọn vẹn cả ${steps.length} bước!`
                  : `✔ Hoàn tất Bước ${safeIndex + 1}! Đang hoàn thiện chấm toàn bài...`
                : `✔ Tuyệt vời! Đã vượt qua Bước ${safeIndex + 1}/${steps.length}.`}
            </p>
            <p className="text-[var(--text-secondary)]">
              {isLastStep
                ? 'Code của bạn được giữ nguyên đầy đủ — sẵn sàng so sánh Code Diff hoặc chuyển bài.'
                : 'Mã nguồn đúng đã được giữ nguyên. Sang bước tiếp theo để viết thêm mà không bị ngắt mạch.'}
            </p>
          </div>

          {!isLastStep ? (
            <button
              type="button"
              data-testid="guided-next-step-btn"
              onClick={onNextStep}
              className="rounded-lg bg-[var(--accent-colab-solid)] px-4 py-2 font-semibold text-white shadow-sm transition hover:opacity-90"
            >
              Sang Bước {safeIndex + 2} →
            </button>
          ) : (
            onSwitchToFullMode && (
              <button
                type="button"
                onClick={onSwitchToFullMode}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1.5 font-semibold text-[var(--text-primary)] hover:border-[var(--accent-colab)]"
              >
                Xem bảng kiểm thử đầy đủ
              </button>
            )
          )}
        </div>
      )}
    </div>
  );
}
