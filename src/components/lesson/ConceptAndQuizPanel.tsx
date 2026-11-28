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
      i += 1; // skip closing fence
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
        <strong key={idx} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code
          key={idx}
          className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs text-emerald-300"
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
      <div className="space-y-3">
        <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
            Mục tiêu bài học
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-300">
            {lesson.learningObjectives.map((obj) => (
              <li key={obj}>{obj}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-slate-300">
          {blocks.map((block, idx) => {
            if (block.type === 'heading') {
              return (
                <h3
                  key={idx}
                  className="pt-2 text-base font-semibold text-white"
                >
                  {renderInlineFormatting(block.content)}
                </h3>
              );
            }
            if (block.type === 'list' && block.items) {
              return (
                <ul key={idx} className="list-disc space-y-1.5 pl-5">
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
                  className="overflow-hidden rounded-lg border border-slate-800 bg-slate-950"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5">
                    <span className="font-mono text-[11px] text-slate-400">
                      Ví dụ Python 3.14
                    </span>
                    {onTryExampleCode && (
                      <button
                        type="button"
                        onClick={() => onTryExampleCode(block.content)}
                        className="rounded bg-sky-500/20 px-2 py-0.5 text-[11px] font-medium text-sky-300 transition hover:bg-sky-500/30"
                      >
                        Nạp vào trình soạn thảo
                      </button>
                    )}
                  </div>
                  <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-emerald-200">
                    {block.content}
                  </pre>
                </div>
              );
            }
            return <p key={idx}>{renderInlineFormatting(block.content)}</p>;
          })}
        </div>
      </div>

      <div
        data-testid="predict-quiz"
        className="rounded-xl border border-slate-800 bg-slate-950/70 p-4"
      >
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-white">
            Câu hỏi Dự đoán đầu ra (Predict the Output)
          </h4>
          {predictPassed && (
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/40">
              Đã hoàn thành
            </span>
          )}
        </div>

        <p className="mt-1 text-xs text-slate-400">
          Đọc kỹ đoạn mã dưới đây và chọn kết quả sẽ in ra màn hình trước khi
          bắt tay vào viết mã:
        </p>

        <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-slate-900 p-3 font-mono text-xs text-sky-200">
          {lesson.predictQuiz.code}
        </pre>

        <div className="mt-3 space-y-2">
          {lesson.predictQuiz.options.map((option, idx) => {
            const isSelected = selectedIndex === idx;
            const isOptionCorrect = idx === lesson.predictQuiz.correctIndex;
            let borderClass = 'border-slate-800 bg-slate-900/70 hover:border-slate-600';
            if (submitted && isOptionCorrect) {
              borderClass = 'border-emerald-500/60 bg-emerald-500/10';
            } else if (submitted && isSelected && !isOptionCorrect) {
              borderClass = 'border-rose-500/60 bg-rose-500/10';
            } else if (isSelected) {
              borderClass = 'border-sky-500/70 bg-sky-500/10';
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
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-slate-600 font-mono text-[11px] text-slate-300">
                  {String.fromCharCode(65 + idx)}
                </span>
                <pre className="font-mono text-xs whitespace-pre-wrap text-slate-200">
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
            className="rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-500 disabled:opacity-40"
          >
            Kiểm tra đáp án
          </button>
          {(isCorrect || predictPassed) && (
            <button
              type="button"
              onClick={onNextTier}
              className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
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
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            <p className="font-semibold">
              {isCorrect
                ? 'Chính xác! Bạn đã hiểu đúng cách Python thực thi.'
                : 'Chưa đúng lắm — hãy xem giải thích và thử chọn lại:'}
            </p>
            <p className="mt-1">{lesson.predictQuiz.explanationVi}</p>
          </div>
        )}
      </div>
    </div>
  );
}
