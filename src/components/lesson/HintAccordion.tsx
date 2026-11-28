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
      className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
          Gợi ý 3 nấc ({unlockedLevel}/3 đã mở)
        </h4>
        {unlockedLevel < 3 && (
          <button
            type="button"
            data-testid="unlock-hint-btn"
            onClick={onUnlockNext}
            className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-200 transition hover:bg-amber-500/25"
          >
            Mở {HINT_LABELS[unlockedLevel]}
          </button>
        )}
      </div>

      {unlockedLevel === 0 ? (
        <p className="mt-2 text-xs text-slate-400">
          Hãy tự suy nghĩ trước khi mở gợi ý. Mỗi nấc sẽ hỗ trợ sâu hơn từ tư
          duy đến khung điền khuyết mà không lộ nguyên đáp án.
        </p>
      ) : (
        <div className="mt-3 space-y-2.5">
          {hints.slice(0, unlockedLevel).map((hintText, idx) => (
            <div
              key={idx}
              data-testid={`hint-level-${idx + 1}`}
              className="rounded-lg border border-amber-500/25 bg-amber-500/5 p-3"
            >
              <p className="text-xs font-semibold text-amber-300">
                {HINT_LABELS[idx]}
              </p>
              <pre className="mt-1.5 font-sans text-xs leading-relaxed whitespace-pre-wrap text-slate-200">
                {hintText}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
