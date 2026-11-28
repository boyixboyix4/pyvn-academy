import { useEffect, useState } from 'react';
import {
  getSwPrecacheState,
  subscribeSwPrecache,
  type SwPrecacheState,
} from '../utils/serviceWorker';

export function PyodideCacheBanner() {
  const [cacheState, setCacheState] = useState<SwPrecacheState>(() =>
    getSwPrecacheState(),
  );
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    return subscribeSwPrecache(setCacheState);
  }, []);

  if (
    dismissed ||
    cacheState.phase === 'idle' ||
    cacheState.phase === 'unsupported'
  ) {
    return null;
  }

  const percent =
    cacheState.total > 0
      ? Math.min(100, Math.round((cacheState.loaded / cacheState.total) * 100))
      : 0;

  if (cacheState.phase === 'error') {
    return (
      <div
        data-testid="pyodide-cache-banner"
        className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
      >
        <span>
          Lưu đệm ngầm Pyodide tạm bỏ qua ({cacheState.error ?? 'ngoại tuyến'}).
          Ứng dụng vẫn chạy bình thường qua mạng.
        </span>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="text-amber-300 underline hover:text-amber-100"
        >
          Ẩn
        </button>
      </div>
    );
  }

  return (
    <div
      data-testid="pyodide-cache-banner"
      className={`rounded-lg border px-3 py-2 text-xs transition ${
        cacheState.phase === 'ready'
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
          : 'border-sky-500/30 bg-sky-500/10 text-sky-200'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              cacheState.phase === 'ready'
                ? 'bg-emerald-400'
                : 'animate-pulse bg-sky-400'
            }`}
          />
          {cacheState.phase === 'ready' ? (
            <span>
              Đã lưu đệm lõi Pyodide 3.14 (.wasm &amp; python_stdlib.zip) — lần mở lại trang gần như tức thì.
            </span>
          ) : (
            <span>
              Đang tải ngầm Pyodide 3.14 ({cacheState.loaded}/{cacheState.total} tệp
              {cacheState.currentFile ? `: ${cacheState.currentFile}` : ''}) — bạn cứ đọc lý thuyết trong lúc chờ!
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="font-mono font-semibold">{percent}%</span>
          {cacheState.phase === 'ready' && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              className="text-emerald-300 hover:text-white"
              aria-label="Đóng thông báo lưu đệm"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {cacheState.phase === 'caching' && (
        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-sky-400 transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
    </div>
  );
}
