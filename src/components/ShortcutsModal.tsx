import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CORE_SHORTCUTS,
  EDITOR_BUILTIN_SHORTCUTS,
  formatKeyToken,
  formatShortcutLabel,
  isMacPlatform,
  type AppActionId,
} from '../config/shortcuts';

export interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteAction: (
    actionId: AppActionId,
    origin?: { x: number; y: number },
  ) => void;
  onOpenFullGuide: () => void;
}

function normalizeVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function ShortcutsModal({
  isOpen,
  onClose,
  onExecuteAction,
  onOpenFullGuide,
}: ShortcutsModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isMac = useMemo(() => isMacPlatform(), []);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const timer = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const filteredItems = useMemo(() => {
    const normalized = normalizeVietnamese(query.trim());
    if (!normalized) return CORE_SHORTCUTS;

    return CORE_SHORTCUTS.filter((item) => {
      const keyText = [
        formatShortcutLabel(item.keys, isMac),
        item.altKeys ? formatShortcutLabel(item.altKeys, isMac) : '',
      ].join(' ');
      const haystack = normalizeVietnamese(
        `${item.labelVi} ${item.descriptionVi} ${item.scopeVi} ${keyText}`,
      );
      return haystack.includes(normalized);
    });
  }, [isMac, query]);

  if (!isOpen) return null;

  return (
    <div
      data-testid="shortcuts-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Bảng 7 phím tắt cốt lõi & Chạy lệnh nhanh"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              7 Phím Tắt Cốt Lõi — Bấm để Chạy Ngay
            </h2>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Click thẳng vào bất kỳ dòng nào bên dưới để kích hoạt ngay •{' '}
              {isMac ? 'macOS (⌘ / ⌥)' : 'Windows / Linux (Ctrl / Alt)'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng bảng phím tắt"
            onClick={onClose}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-sm text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            ×
          </button>
        </div>

        {/* Search */}
        <div className="border-b border-[var(--border-subtle)] px-4 py-2.5">
          <input
            ref={inputRef}
            type="search"
            data-testid="shortcuts-modal-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Lọc trong 7 phím tắt cốt lõi (vd: chạy thử, sáng/tối, focus, ctrl+k)..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        {/* Click-to-Run 7 Core Shortcuts */}
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {filteredItems.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">
              Không tìm thấy phím tắt khớp với &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                data-testid={`shortcut-run-${item.actionId}`}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const origin = {
                    x: e.clientX || rect.left + rect.width / 2,
                    y: e.clientY || rect.top + rect.height / 2,
                  };
                  onClose();
                  if (item.actionId !== 'toggleShortcutsModal') {
                    onExecuteAction(item.actionId, origin);
                  }
                }}
                className="group flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-left transition hover:border-[var(--accent-colab)] hover:bg-[var(--accent-colab-soft)]/35 focus:border-[var(--accent-colab)] focus:outline-none"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-colab)]">
                      {item.labelVi}
                    </span>
                    <span className="rounded bg-[var(--bg-canvas)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                      {item.scopeVi}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {item.descriptionVi}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="hidden text-[11px] font-semibold text-[var(--accent-colab)] opacity-0 transition group-hover:opacity-100 sm:inline">
                    Bấm để chạy ↗
                  </span>
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex items-center gap-1">
                      {item.keys.map((token, idx) => (
                        <span
                          key={`${item.id}-k-${idx}`}
                          className="inline-flex items-center gap-1"
                        >
                          {idx > 0 && (
                            <span className="text-[10px] text-[var(--text-muted)]">
                              +
                            </span>
                          )}
                          <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                            {formatKeyToken(token, isMac)}
                          </kbd>
                        </span>
                      ))}
                    </div>
                    {item.altKeys && (
                      <span className="font-mono text-[10px] text-[var(--text-muted)]">
                        hoặc {formatShortcutLabel(item.altKeys, isMac)}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))
          )}

          {/* Compact CodeMirror 6 Native Note */}
          <div className="mt-2 rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
            <span className="font-semibold text-[var(--text-primary)]">
              Phím soạn thảo gốc CodeMirror 6:
            </span>{' '}
            {EDITOR_BUILTIN_SHORTCUTS.map((ed, idx) => (
              <span key={ed.id}>
                {idx > 0 ? ' • ' : ''}
                <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 py-0.5 font-mono text-[10px] text-[var(--text-primary)]">
                  {formatShortcutLabel(ed.keys, isMac)}
                </kbd>{' '}
                <span>({ed.labelVi})</span>
              </span>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
          <span className="text-[11px] text-[var(--text-secondary)]">
            Nhấn{' '}
            <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px]">
              Esc
            </kbd>{' '}
            để đóng (hoặc thoát Focus Mode)
          </span>
          <button
            type="button"
            data-testid="shortcuts-open-full-guide-btn"
            onClick={() => {
              onClose();
              onOpenFullGuide();
            }}
            className="rounded-lg bg-[var(--accent-primary-solid)] px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90"
          >
            Mở trang Hướng dẫn đầy đủ →
          </button>
        </div>
      </div>
    </div>
  );
}
