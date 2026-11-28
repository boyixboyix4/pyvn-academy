import { useState, type FormEvent } from 'react';
import type { VfsMode } from '../../workers/protocol';

export interface FileExplorerProps {
  files: Record<string, string>;
  activeFile: string;
  vfsMode: VfsMode;
  onSelectFile: (name: string) => void;
  onCreateFile: (name: string) => void;
  onDeleteFile: (name: string) => void;
  onResetFiles: () => void;
}

export function FileExplorer({
  files,
  activeFile,
  vfsMode,
  onSelectFile,
  onCreateFile,
  onDeleteFile,
  onResetFiles,
}: FileExplorerProps) {
  const [creating, setCreating] = useState(false);
  const [draftName, setDraftName] = useState('');

  const fileNames = Object.keys(files).sort((a, b) => {
    if (a === 'main.py') return -1;
    if (b === 'main.py') return 1;
    return a.localeCompare(b);
  });

  const handleCreate = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = draftName.trim().replace(/^\/+/, '');
    if (!cleaned || files[cleaned] !== undefined) {
      return;
    }
    onCreateFile(cleaned);
    setDraftName('');
    setCreating(false);
  };

  return (
    <div
      data-testid="file-explorer"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/70 px-3 py-2"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          title={
            vfsMode === 'idbfs'
              ? 'Hệ tệp bền vững IndexedDB (IDBFS)'
              : 'Hệ tệp bộ nhớ tạm (MEMFS)'
          }
          className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-400"
        >
          {vfsMode === 'idbfs' ? 'IDBFS' : 'MEMFS'}
        </span>

        {fileNames.map((name) => {
          const isActive = name === activeFile;
          return (
            <div
              key={name}
              className={`flex items-center rounded-md border text-xs ${
                isActive
                  ? 'border-sky-500/60 bg-sky-500/15 text-sky-200'
                  : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectFile(name)}
                className="px-2.5 py-1 font-mono text-xs"
              >
                {name}
              </button>
              {name !== 'main.py' && (
                <button
                  type="button"
                  aria-label={`Xóa tệp ${name}`}
                  onClick={() => onDeleteFile(name)}
                  className="pr-2 text-slate-500 hover:text-rose-400"
                >
                  ×
                </button>
              )}
            </div>
          );
        })}

        {creating ? (
          <form onSubmit={handleCreate} className="flex items-center gap-1">
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="utils.py"
              autoFocus
              className="w-28 rounded border border-sky-500/50 bg-slate-900 px-2 py-0.5 font-mono text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              className="rounded bg-sky-600 px-2 py-0.5 text-xs font-medium text-white"
            >
              Tạo
            </button>
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setDraftName('');
              }}
              className="rounded bg-slate-800 px-1.5 py-0.5 text-xs text-slate-400"
            >
              Hủy
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="rounded-md border border-dashed border-slate-700 px-2 py-1 text-xs text-slate-400 transition hover:border-slate-500 hover:text-slate-200"
          >
            + Tệp mới
          </button>
        )}
      </div>

      <button
        type="button"
        data-testid="reset-code-btn"
        onClick={onResetFiles}
        className="rounded border border-slate-700/80 bg-slate-900 px-2 py-1 text-xs text-slate-300 transition hover:border-amber-500/50 hover:text-amber-300"
      >
        Khôi phục mã gốc
      </button>
    </div>
  );
}
