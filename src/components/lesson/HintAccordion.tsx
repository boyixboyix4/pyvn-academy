export interface HintAccordionProps {
  hints: [string, string, string];
  unlockedLevel: number;
  onUnlockNext: () => void;
}

const HINT_LABELS = [
  'Gợi ý 1 — Hướng tư duy',
  'Gợi ý 2 — Cú pháp Python',
  'Gợi ý 3 — Khung điền khuyết',
] as const;

export function HintAccordion({
  hints,
  unlockedLevel,
  onUnlockNext,
}: HintAccordionProps) {
  return (
    <div
      data-testid="hint-accordion"
      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-colab)]">
          Gợi ý 3 nấc ({unlockedLevel}/3 đã mở)
        </h4>
        {unlockedLevel < 3 && (
          <button
            type="button"
            data-testid="unlock-hint-btn"
            onClick={onUnlockNext}
            className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-medium text-[var(--accent-colab)] transition hover:border-[var(--accent-colab)]"
          >
            Mở {HINT_LABELS[unlockedLevel]}
          </button>
        )}
      </div>

      {unlockedLevel === 0 ? (
        <p className="mt-2 text-xs text-[var(--text-secondary)]">
          Hãy tự suy nghĩ trước khi mở gợi ý. Mỗi nấc sẽ hỗ trợ sâu hơn từ tư
          duy đến khung điền khuyết mà không lộ nguyên đáp án.
        </p>
      ) : (
        <div className="mt-3 space-y-2.5">
          {hints.slice(0, unlockedLevel).map((hintText, idx) => (
            <div
              key={idx}
              data-testid={`hint-level-${idx + 1}`}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
            >
              <p className="text-xs font-semibold text-[var(--accent-colab)]">
                {HINT_LABELS[idx]}
              </p>
              <pre className="mt-1.5 font-sans text-xs leading-relaxed whitespace-pre-wrap text-[var(--text-primary)]">
                {hintText}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
