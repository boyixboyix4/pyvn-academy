import { useState } from 'react';
import type { LessonSpec } from '../../types/lesson';
import { RichMarkdown, RichTextInline } from '../common/RichMarkdown';

export interface ConceptAndQuizPanelProps {
  lesson: LessonSpec;
  predictPassed: boolean;
  onPredictPassed: () => void;
  onTryExampleCode?: (code: string) => void;
  onNextTier: () => void;
}

export function ConceptAndQuizPanel({
  lesson,
  predictPassed,
  onPredictPassed,
  onTryExampleCode,
  onNextTier,
}: ConceptAndQuizPanelProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(
    predictPassed ? lesson.predictQuiz.correctIndex : null,
  );
  const [submitted, setSubmitted] = useState<boolean>(predictPassed);

  const isCorrect =
    submitted && selectedIndex === lesson.predictQuiz.correctIndex;

  const handleCheckAnswer = () => {
    if (selectedIndex === null) return;
    setSubmitted(true);
    if (selectedIndex === lesson.predictQuiz.correctIndex) {
      onPredictPassed();
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-colab)]">
            Mục tiêu bài học
          </p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {lesson.learningObjectives.map((obj) => (
              <li key={obj}>
                <RichTextInline text={obj} />
              </li>
            ))}
          </ul>
        </div>

        <RichMarkdown
          content={lesson.conceptMarkdownVi}
          onTryCode={onTryExampleCode}
        />
      </div>

      <div
        data-testid="predict-quiz"
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
            Câu hỏi Dự đoán đầu ra (Predict the Output)
          </h4>
          {predictPassed && (
            <span className="rounded-full bg-[var(--accent-success-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-success)]">
              Đã hoàn thành
            </span>
          )}
        </div>

        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          Đọc kỹ đoạn mã dưới đây và chọn kết quả sẽ in ra màn hình trước khi
          bắt tay vào viết mã:
        </p>

        <pre className="mt-3 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-code)] p-3 font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-words text-[var(--text-primary)]">
          {lesson.predictQuiz.code}
        </pre>

        <div className="mt-3 space-y-2">
          {lesson.predictQuiz.options.map((option, idx) => {
            const isSelected = selectedIndex === idx;
            const isOptionCorrect = idx === lesson.predictQuiz.correctIndex;
            let borderClass =
              'border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)]';
            if (submitted && isOptionCorrect) {
              borderClass =
                'border-[var(--accent-success)]/60 bg-[var(--accent-success-soft)]';
            } else if (submitted && isSelected && !isOptionCorrect) {
              borderClass =
                'border-[var(--accent-danger)]/60 bg-[var(--accent-danger-soft)]';
            } else if (isSelected) {
              borderClass =
                'border-[var(--accent-primary)]/70 bg-[var(--accent-primary-soft)]';
            }

            return (
              <button
                key={idx}
                type="button"
                data-testid={`predict-option-${idx}`}
                onClick={() => {
                  setSelectedIndex(idx);
                  setSubmitted(false);
                }}
                className={`flex w-full items-start gap-3 rounded-lg border p-3 text-left transition ${borderClass}`}
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--border-strong)] font-mono text-[11px] text-[var(--text-secondary)]">
                  {String.fromCharCode(65 + idx)}
                </span>
                <pre className="font-mono text-xs whitespace-pre-wrap break-words text-[var(--text-primary)]">
                  {option}
                </pre>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="predict-check-btn"
            disabled={selectedIndex === null}
            onClick={handleCheckAnswer}
            className="rounded-lg bg-[var(--accent-primary-solid)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-40"
          >
            Kiểm tra đáp án
          </button>
          {(isCorrect || predictPassed) && (
            <button
              type="button"
              onClick={onNextTier}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent-primary)]"
            >
              Tiếp sang Tầng 2 →
            </button>
          )}
        </div>

        {submitted && (
          <div
            data-testid="predict-feedback"
            className={`mt-3 rounded-lg border p-3 text-xs leading-relaxed ${
              isCorrect
                ? 'border-[var(--accent-success)]/45 bg-[var(--accent-success-soft)] text-[var(--text-primary)]'
                : 'border-[var(--accent-danger)]/45 bg-[var(--accent-danger-soft)] text-[var(--text-primary)]'
            }`}
          >
            <p className="font-semibold">
              {isCorrect
                ? 'Chính xác! Bạn đã hiểu đúng cách Python thực thi.'
                : 'Chưa đúng lắm — hãy xem giải thích và thử chọn lại:'}
            </p>
            <p className="mt-1 text-[var(--text-secondary)]">
              <RichTextInline text={lesson.predictQuiz.explanationVi} />
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
