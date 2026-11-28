import { useState, type ReactNode } from 'react';
import type { LessonSpec } from '../../types/lesson';

export interface ConceptAndQuizPanelProps {
  lesson: LessonSpec;
  predictPassed: boolean;
  onPredictPassed: () => void;
  onTryExampleCode?: (code: string) => void;
  onNextTier: () => void;
}

interface MarkdownBlock {
  type: 'heading' | 'list' | 'code' | 'paragraph';
  content: string;
  items?: string[];
}

function parseSimpleMarkdown(markdown: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  const lines = markdown.split(/\r?\n/);
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i] ?? '';
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? '').trim().startsWith('```')) {
        codeLines.push(lines[i] ?? '');
        i += 1;
      }
      i += 1;
      blocks.push({ type: 'code', content: codeLines.join('\n') });
      continue;
    }

    if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
      blocks.push({
        type: 'heading',
        content: trimmed.replace(/^#{2,3}\s+/, ''),
      });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('- ')) {
        items.push((lines[i] ?? '').trim().slice(2));
        i += 1;
      }
      blocks.push({ type: 'list', content: '', items });
      continue;
    }

    const paraLines: string[] = [trimmed];
    i += 1;
    while (
      i < lines.length &&
      (lines[i] ?? '').trim().length > 0 &&
      !(lines[i] ?? '').trim().startsWith('#') &&
      !(lines[i] ?? '').trim().startsWith('- ') &&
      !(lines[i] ?? '').trim().startsWith('```')
    ) {
      paraLines.push((lines[i] ?? '').trim());
      i += 1;
    }
    blocks.push({ type: 'paragraph', content: paraLines.join(' ') });
  }

  return blocks;
}

function renderInlineFormatting(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-[var(--text-primary)]">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--accent-primary)]"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{token}</span>;
  });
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

  const blocks = parseSimpleMarkdown(lesson.conceptMarkdownVi);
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
              <li key={obj}>{obj}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-3.5 text-[14.5px] leading-7 text-[var(--text-primary)]">
          {blocks.map((block, idx) => {
            if (block.type === 'heading') {
              return (
                <h3
                  key={idx}
                  className="pt-2 text-base font-semibold text-[var(--text-primary)]"
                >
                  {renderInlineFormatting(block.content)}
                </h3>
              );
            }
            if (block.type === 'list' && block.items) {
              return (
                <ul
                  key={idx}
                  className="list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed text-[var(--text-secondary)]"
                >
                  {block.items.map((item, itemIdx) => (
                    <li key={itemIdx}>{renderInlineFormatting(item)}</li>
                  ))}
                </ul>
              );
            }
            if (block.type === 'code') {
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-code)]"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
                    <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                      Ví dụ Python 3.14
                    </span>
                    {onTryExampleCode && (
                      <button
                        type="button"
                        onClick={() => onTryExampleCode(block.content)}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-primary)] transition hover:border-[var(--accent-primary)]"
                      >
                        Nạp vào trình soạn thảo
                      </button>
                    )}
                  </div>
                  <pre className="overflow-x-auto p-3.5 font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-words text-[var(--text-primary)]">
                    {block.content}
                  </pre>
                </div>
              );
            }
            return (
              <p key={idx} className="text-[14px] leading-7 text-[var(--text-secondary)]">
                {renderInlineFormatting(block.content)}
              </p>
            );
          })}
        </div>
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
              {lesson.predictQuiz.explanationVi}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
