import { useMemo, useState, type FormEvent } from 'react';
import { getShortcutLabel, isMacPlatform } from '../../config/shortcuts';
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
  const isMac = useMemo(() => isMacPlatform(), []);
  const resetShortcut = getShortcutLabel('resetFiles', isMac);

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
      className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2"
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          title={
            vfsMode === 'idbfs'
              ? 'Hệ tệp bền vững IndexedDB (IDBFS)'
              : 'Hệ tệp bộ nhớ tạm (MEMFS)'
          }
          className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--text-muted)]"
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
                  ? 'border-[var(--accent-primary)]/60 bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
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
                  className="pr-2 text-[var(--text-muted)] hover:text-[var(--accent-danger)]"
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
              className="w-28 rounded border border-[var(--accent-primary)]/60 bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-xs text-[var(--text-primary)] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded bg-[var(--accent-primary-solid)] px-2 py-0.5 text-xs font-medium text-white"
            >
              Tạo
            </button>
            <button
              type="button"
              onClick={() => {
                setCreating(false);
                setDraftName('');
              }}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-xs text-[var(--text-secondary)]"
            >
              Hủy
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="rounded-md border border-dashed border-[var(--border-strong)] px-2 py-1 text-xs text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            + Tệp mới
          </button>
        )}
      </div>

      <button
        type="button"
        data-testid="reset-code-btn"
        title={`Khôi phục mã gốc (${resetShortcut})`}
        onClick={onResetFiles}
        className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
      >
        Khôi phục mã gốc
      </button>
    </div>
  );
}
