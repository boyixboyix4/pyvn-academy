import type { ViErrorInfo } from '../../workers/protocol';

export interface ViErrorCardProps {
  error: ViErrorInfo;
}

export function ViErrorCard({ error }: ViErrorCardProps) {
  return (
    <div
      data-testid="vi-error-card"
      className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 text-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono font-bold text-rose-300">
          Lỗi {error.errorType}
        </span>
        {error.line !== null && (
          <span className="rounded bg-rose-500/20 px-2 py-0.5 font-mono text-[11px] text-rose-200">
            Dòng {error.line}
          </span>
        )}
      </div>

      <dl className="mt-3 space-y-2 leading-relaxed">
        <div>
          <dt className="font-semibold text-rose-200">1. Vị trí lỗi</dt>
          <dd className="mt-0.5 text-slate-200">{error.locationVi}</dd>
        </div>
        <div>
          <dt className="font-semibold text-amber-200">2. Nguyên nhân</dt>
          <dd className="mt-0.5 text-slate-200">{error.causeVi}</dd>
        </div>
        <div>
          <dt className="font-semibold text-emerald-300">3. Gợi ý sửa</dt>
          <dd className="mt-0.5 text-slate-200">{error.suggestionVi}</dd>
        </div>
      </dl>

      {error.traceback && (
        <details className="mt-3">
          <summary className="cursor-pointer text-[11px] text-slate-400 hover:text-slate-200">
            Xem thông báo gốc từ Python 3.14
          </summary>
          <pre className="mt-2 overflow-x-auto rounded bg-slate-950/90 p-2.5 font-mono text-[11px] text-rose-300">
            {error.traceback}
          </pre>
        </details>
      )}
    </div>
  );
}
