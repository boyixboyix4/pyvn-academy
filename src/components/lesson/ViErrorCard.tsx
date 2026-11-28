import type { ViErrorInfo } from '../../workers/protocol';

export interface ViErrorCardProps {
  error: ViErrorInfo;
}

export function ViErrorCard({ error }: ViErrorCardProps) {
  return (
    <div
      data-testid="vi-error-card"
      className="rounded-xl border border-[var(--accent-danger)]/45 bg-[var(--accent-danger-soft)] p-4 text-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono font-bold text-[var(--accent-danger)]">
          Lỗi {error.errorType}
        </span>
        {error.line !== null && (
          <span className="rounded bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[11px] text-[var(--accent-danger)]">
            Dòng {error.line}
          </span>
        )}
      </div>

      <dl className="mt-3 space-y-2 leading-relaxed">
        <div>
          <dt className="font-semibold text-[var(--accent-danger)]">
            1. Vị trí lỗi
          </dt>
          <dd className="mt-0.5 text-[var(--text-primary)]">
            {error.locationVi}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-[var(--accent-amber)]">
            2. Nguyên nhân
          </dt>
          <dd className="mt-0.5 text-[var(--text-primary)]">
            {error.causeVi}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-[var(--accent-success)]">
            3. Gợi ý sửa
          </dt>
          <dd className="mt-0.5 text-[var(--text-primary)]">
            {error.suggestionVi}
          </dd>
        </div>
      </dl>

      {error.traceback && (
        <details className="mt-3">
          <summary className="cursor-pointer text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            Xem thông báo gốc từ Python 3.14
          </summary>
          <pre className="mt-2 overflow-x-auto rounded bg-[var(--bg-inset)] p-2.5 font-mono text-[11px] text-[var(--accent-danger)]">
            {error.traceback}
          </pre>
        </details>
      )}
    </div>
  );
}
