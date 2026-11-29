import { useEffect, useMemo, useRef, useState } from 'react';
import {
  formatShortcutLabel,
  isMacPlatform,
  SHORTCUT_GROUPS,
} from '../config/shortcuts';

export interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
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
    }, 10);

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

  const filteredGroups = useMemo(() => {
    const normalized = normalizeVietnamese(query.trim());
    if (!normalized) return SHORTCUT_GROUPS;

    return SHORTCUT_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        const keyText = [
          formatShortcutLabel(item.keys, isMac),
          item.altKeys ? formatShortcutLabel(item.altKeys, isMac) : '',
        ].join(' ');
        const haystack = normalizeVietnamese(
          `${group.titleVi} ${item.labelVi} ${item.descriptionVi} ${keyText}`,
        );
        return haystack.includes(normalized);
      }),
    })).filter((group) => group.items.length > 0);
  }, [isMac, query]);

  if (!isOpen) return null;

  return (
    <div
      data-testid="shortcuts-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Bảng tra cứu phím tắt nhanh"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-[2px] sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[86vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3">
          <div>
            <h2 className="text-sm font-bold text-[var(--text-primary)]">
              Bảng tra cứu phím tắt nhanh
            </h2>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Đang hiển thị nhãn phím cho {isMac ? 'macOS (⌘ / ⌥)' : 'Windows / Linux (Ctrl / Alt)'}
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
            placeholder="Lọc nhanh phím tắt hoặc tên tính năng (vd: chấm bài, alt+t, focus)..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>

        {/* Groups Grid */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {filteredGroups.length === 0 ? (
            <p className="py-8 text-center text-xs text-[var(--text-muted)]">
              Không tìm thấy phím tắt khớp với &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filteredGroups.map((group) => (
              <div key={group.id} className="space-y-2">
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-colab)]">
                  {group.titleVi}
                </h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {group.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                          {item.labelVi}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-secondary)]">
                          {item.scopeVi}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
                          {formatShortcutLabel(item.keys, isMac)}
                        </kbd>
                        {item.altKeys && (
                          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                            {formatShortcutLabel(item.altKeys, isMac)}
                          </kbd>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
          <span className="text-[11px] text-[var(--text-secondary)]">
            Nhấn <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px]">Esc</kbd> để đóng (hoặc thoát Focus Mode)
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
