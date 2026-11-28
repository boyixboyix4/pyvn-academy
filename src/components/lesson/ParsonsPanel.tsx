import { useMemo, useState } from 'react';
import type { LessonSpec } from '../../types/lesson';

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
  // Rotate & interleave deterministically so initial order never accidentally matches solved order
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
          <span className="rounded bg-violet-500/15 px-2 py-0.5 text-[11px] font-semibold text-violet-300 ring-1 ring-violet-500/30">
            {hasFadedBlanks
              ? 'Tầng 2 — Faded Parsons (Xếp khối & điền khuyết)'
              : 'Tầng 2 — Xếp khối Parsons'}
          </span>
          <p className="mt-2 text-sm leading-relaxed text-slate-200">
            {task.promptVi}
          </p>
        </div>
        {passed && (
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/40">
            Đã hoàn thành
          </span>
        )}
      </div>

      <p className="text-xs text-slate-400">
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
                  ? 'border-sky-400 bg-sky-500/15 opacity-75'
                  : 'border-slate-700 bg-slate-900/90 hover:border-slate-500'
              }`}
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span className="cursor-grab font-mono text-xs text-slate-500 select-none">
                  ⋮⋮
                </span>
                <span className="w-5 shrink-0 font-mono text-xs text-slate-500">
                  {idx + 1}.
                </span>
                <div className="min-w-0 flex-1 font-mono text-xs text-emerald-200">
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
                        className="w-36 rounded border border-violet-500/50 bg-slate-950 px-2 py-0.5 font-mono text-xs text-white focus:border-violet-400 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <span className="break-all whitespace-pre-wrap">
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
                  className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-xs text-slate-200 hover:bg-slate-700 disabled:opacity-30"
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label={`Di chuyển dòng ${idx + 1} xuống`}
                  disabled={idx === orderedItems.length - 1}
                  onClick={() => moveItem(idx, idx + 1)}
                  className="rounded border border-slate-700 bg-slate-800 px-1.5 py-0.5 text-xs text-slate-200 hover:bg-slate-700 disabled:opacity-30"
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
            className="rounded-lg bg-violet-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-violet-500"
          >
            Kiểm tra thứ tự
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
          >
            Xáo trộn lại
          </button>
        </div>

        <button
          type="button"
          data-testid="switch-to-free-code-btn"
          onClick={onSwitchToFreeCode}
          className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
        >
          Chuyển sang tự gõ mã →
        </button>
      </div>

      {feedback && (
        <div
          data-testid="parsons-feedback"
          className={`rounded-lg border p-3 text-xs leading-relaxed ${
            feedback.ok
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
              : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
          }`}
        >
          {feedback.messageVi}
        </div>
      )}
    </div>
  );
}
