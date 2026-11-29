import { useMemo, useState } from 'react';
import type { LessonSpec } from '../../types/lesson';
import { RichMarkdown, RichTextInline } from '../common/RichMarkdown';

export interface ParsonsPanelProps {
  task: NonNullable<LessonSpec['parsonsTask']>;
  passed: boolean;
  onPassed: () => void;
  onSwitchToFreeCode: () => void;
}

interface ParsonsBlockItem {
  id: string;
  originalIndex: number;
  text: string;
  isDistractor: boolean;
}

function deterministicShuffle<T>(items: T[]): T[] {
  if (items.length <= 1) return [...items];
  const copy = [...items];
  const half = Math.ceil(copy.length / 2);
  const firstHalf = copy.slice(0, half).reverse();
  const secondHalf = copy.slice(half);
  const result: T[] = [];
  const maxLen = Math.max(firstHalf.length, secondHalf.length);
  for (let i = 0; i < maxLen; i += 1) {
    const b = secondHalf[i];
    const a = firstHalf[i];
    if (b !== undefined) result.push(b);
    if (a !== undefined) result.push(a);
  }
  return result;
}

export function ParsonsPanel({
  task,
  passed,
  onPassed,
  onSwitchToFreeCode,
}: ParsonsPanelProps) {
  const initialItems = useMemo<ParsonsBlockItem[]>(() => {
    const realBlocks: ParsonsBlockItem[] = task.blocks.map((text, idx) => ({
      id: `block-${idx}`,
      originalIndex: idx,
      text,
      isDistractor: false,
    }));
    const distractors: ParsonsBlockItem[] = (task.distractors ?? []).map(
      (text, idx) => ({
        id: `distractor-${idx}`,
        originalIndex: -1,
        text,
        isDistractor: true,
      }),
    );
    return passed
      ? realBlocks
      : deterministicShuffle([...realBlocks, ...distractors]);
  }, [passed, task.blocks, task.distractors]);

  const [orderedItems, setOrderedItems] =
    useState<ParsonsBlockItem[]>(initialItems);
  const [fadedInputs, setFadedInputs] = useState<Record<number, string>>(() => {
    const init: Record<number, string> = {};
    if (task.fadedBlanks && passed) {
      for (const [k, v] of Object.entries(task.fadedBlanks)) {
        init[Number(k)] = v;
      }
    }
    return init;
  });
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    messageVi: string;
  } | null>(null);

  const moveItem = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      toIndex < 0 ||
      toIndex >= orderedItems.length
    ) {
      return;
    }
    setOrderedItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      if (moved) {
        next.splice(toIndex, 0, moved);
      }
      return next;
    });
    setFeedback(null);
  };

  const handleReset = () => {
    const realBlocks: ParsonsBlockItem[] = task.blocks.map((text, idx) => ({
      id: `block-${idx}`,
      originalIndex: idx,
      text,
      isDistractor: false,
    }));
    const distractors: ParsonsBlockItem[] = (task.distractors ?? []).map(
      (text, idx) => ({
        id: `distractor-${idx}`,
        originalIndex: -1,
        text,
        isDistractor: true,
      }),
    );
    setOrderedItems(deterministicShuffle([...realBlocks, ...distractors]));
    setFadedInputs({});
    setFeedback(null);
  };

  const handleCheck = () => {
    const nonDistractors = orderedItems.filter((item) => !item.isDistractor);
    const expectedOrderCorrect =
      nonDistractors.length === task.blocks.length &&
      nonDistractors.every((item, idx) => item.originalIndex === idx);

    if (!expectedOrderCorrect) {
      setFeedback({
        ok: false,
        messageVi:
          'Thứ tự các dòng mã chưa khớp hoàn toàn. Hãy đọc lại yêu cầu từ trên xuống dưới và sắp xếp lại nhé.',
      });
      return;
    }

    if (task.fadedBlanks) {
      for (const [lineIdxStr, expectedAnswer] of Object.entries(
        task.fadedBlanks,
      )) {
        const lineIdx = Number(lineIdxStr);
        const actual = (fadedInputs[lineIdx] ?? '').trim();
        if (actual !== expectedAnswer.trim()) {
          setFeedback({
            ok: false,
            messageVi: `Ô điền khuyết ở khối lệnh dòng ${lineIdx + 1} chưa chính xác. Hãy kiểm tra lại biểu thức cần điền.`,
          });
          return;
        }
      }
    }

    setFeedback({
      ok: true,
      messageVi:
        'Xuất sắc! Bạn đã sắp xếp chính xác cấu trúc chương trình. Sẵn sàng sang Tầng 3 tự gõ mã!',
    });
    onPassed();
  };

  const hasFadedBlanks =
    task.fadedBlanks !== undefined && Object.keys(task.fadedBlanks).length > 0;

  return (
    <div data-testid="parsons-panel" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <span className="rounded bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-primary)]">
            {hasFadedBlanks
              ? 'Tầng 2 — Faded Parsons (Xếp khối & điền khuyết)'
              : 'Tầng 2 — Xếp khối Parsons'}
          </span>
          <div className="mt-2">
            <RichMarkdown content={task.promptVi} compact />
          </div>
        </div>
        {passed && (
          <span className="rounded-full bg-[var(--accent-success-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-success)]">
            Đã hoàn thành
          </span>
        )}
      </div>

      <p className="text-xs text-[var(--text-secondary)]">
        Kéo-thả các thẻ mã (hoặc dùng nút ↑ / ↓) để sắp xếp đúng thứ tự thực
        thi:
      </p>

      <div className="space-y-2">
        {orderedItems.map((item, idx) => {
          const fadedBlankAnswer =
            item.originalIndex >= 0
              ? task.fadedBlanks?.[item.originalIndex]
              : undefined;

          return (
            <div
              key={item.id}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null) {
                  moveItem(dragIndex, idx);
                  setDragIndex(null);
                }
              }}
              data-testid={`parsons-block-${idx}`}
              className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition ${
                dragIndex === idx
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] opacity-80'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span className="cursor-grab font-mono text-xs text-[var(--text-muted)] select-none">
                  ⋮⋮
                </span>
                <span className="w-5 shrink-0 font-mono text-xs text-[var(--text-muted)]">
                  {idx + 1}.
                </span>
                <div className="min-w-0 flex-1 font-mono text-xs text-[var(--text-primary)]">
                  {fadedBlankAnswer !== undefined ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{item.text.replace(fadedBlankAnswer, '')}</span>
                      <input
                        type="text"
                        aria-label={`Điền khuyết dòng ${idx + 1}`}
                        value={fadedInputs[item.originalIndex] ?? ''}
                        onChange={(e) =>
                          setFadedInputs((prev) => ({
                            ...prev,
                            [item.originalIndex]: e.target.value,
                          }))
                        }
                        placeholder="Điền phần thiếu..."
                        className="w-36 rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                      />
                    </div>
                  ) : (
                    <span className="break-words whitespace-pre-wrap">
                      {item.text}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  aria-label={`Di chuyển dòng ${idx + 1} lên`}
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, idx - 1)}
                  className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Di chuyển dòng ${idx + 1} xuống`}
                  disabled={idx === orderedItems.length - 1}
                  onClick={() => moveItem(idx, idx + 1)}
                  className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30"
                >
                  ↓
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="parsons-check-btn"
            onClick={handleCheck}
            className="rounded-lg bg-[var(--accent-primary-solid)] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Kiểm tra thứ tự
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            Xáo trộn lại
          </button>
        </div>

        <button
          type="button"
          data-testid="switch-to-free-code-btn"
          onClick={onSwitchToFreeCode}
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-success)] transition hover:border-[var(--accent-success)]"
        >
          Chuyển sang tự gõ mã →
        </button>
      </div>

      {feedback && (
        <div
          data-testid="parsons-feedback"
          className={`rounded-lg border p-3 text-xs leading-relaxed ${
            feedback.ok
              ? 'border-[var(--accent-success)]/45 bg-[var(--accent-success-soft)] text-[var(--text-primary)]'
              : 'border-[var(--accent-amber)]/45 bg-[var(--accent-amber-soft)] text-[var(--text-primary)]'
          }`}
        >
          <RichTextInline text={feedback.messageVi} />
        </div>
      )}
    </div>
  );
}
