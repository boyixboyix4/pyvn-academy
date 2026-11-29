import { useEffect, useMemo, useRef, useState } from 'react';
import { getShortcutLabel, isMacPlatform } from '../../config/shortcuts';
import { ALL_LESSON_METAS, CURRICULUM_META_MODULES } from '../../content/catalog';
import type { ThemeMode } from '../../hooks/useTheme';
import type { LayoutMode } from '../../hooks/useWorkspacePrefs';
import type { AppView } from './TopBar';

export interface CommandPaletteProps {
  isOpen: boolean;
  theme: ThemeMode;
  layoutMode: LayoutMode;
  focusMode: boolean;
  onClose: () => void;
  onSelectLesson: (lessonId: string) => void;
  onToggleTheme: () => void;
  onToggleLayout: () => void;
  onToggleFocusMode: () => void;
  onOpenScratchpad: () => void;
  onOpenNotes: () => void;
  onOpenOutline: () => void;
  onOpenShortcutsModal: () => void;
  onOpenBackupModal: () => void;
  onOpenNotesHub: () => void;
  onToggleFocusTimer: () => void;
  onOpenCodeDiff: () => void;
  onSelectView: (view: AppView) => void;
}

interface PaletteItem {
  id: string;
  group: 'Lệnh nhanh' | 'Bài học & Dự án';
  label: string;
  subtitle: string;
  shortcut?: string;
  run: () => void;
}

function normalizeVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function CommandPalette({
  isOpen,
  theme,
  layoutMode,
  focusMode,
  onClose,
  onSelectLesson,
  onToggleTheme,
  onToggleLayout,
  onToggleFocusMode,
  onOpenScratchpad,
  onOpenNotes,
  onOpenOutline,
  onOpenShortcutsModal,
  onOpenBackupModal,
  onOpenNotesHub,
  onToggleFocusTimer,
  onOpenCodeDiff,
  onSelectView,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isMac = useMemo(() => isMacPlatform(), []);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      window.setTimeout(() => {
        inputRef.current?.focus({ preventScroll: true });
      }, 10);
    }
  }, [isOpen]);

  const moduleTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const mod of CURRICULUM_META_MODULES) {
      map.set(mod.id, mod.titleVi);
    }
    return map;
  }, []);

  const items = useMemo<PaletteItem[]>(() => {
    const actions: PaletteItem[] = [
      {
        id: 'cmd-backup',
        group: 'Lệnh nhanh',
        label: 'Mở Sao lưu & Đồng bộ (.json / Tệp cố định / GitHub Gist)',
        subtitle: 'Xuất/nhập sao lưu, tự lưu trên máy và đồng bộ đa thiết bị',
        run: () => {
          onClose();
          onOpenBackupModal();
        },
      },
      {
        id: 'cmd-guide',
        group: 'Lệnh nhanh',
        label: 'Mở trang Hướng dẫn & Phím tắt Click-to-Run',
        subtitle: 'Xem giải phẫu giao diện, 7 phím tắt cốt lõi và kích hoạt lệnh trực tiếp',
        run: () => {
          onSelectView('guide');
          onClose();
        },
      },
      {
        id: 'cmd-shortcuts-modal',
        group: 'Lệnh nhanh',
        label: 'Mở bảng tra cứu phím tắt nhanh',
        subtitle: 'Hộp thoại phím tắt bật ngay trên màn hình hiện tại',
        shortcut: getShortcutLabel('toggleShortcutsModal', isMac),
        run: () => {
          onClose();
          onOpenShortcutsModal();
        },
      },
      {
        id: 'cmd-theme',
        group: 'Lệnh nhanh',
        label:
          theme === 'dark'
            ? 'Đổi sang chế độ Sáng (Colab Light)'
            : 'Đổi sang chế độ Tối (Colab Dark)',
        subtitle: 'Chuyển giao diện Sáng/Tối kèm hiệu ứng loang mượt',
        shortcut: getShortcutLabel('toggleTheme', isMac),
        run: () => {
          onToggleTheme();
          onClose();
        },
      },
      {
        id: 'cmd-layout',
        group: 'Lệnh nhanh',
        label:
          layoutMode === 'notebook'
            ? 'Ghim sang bố cục Split IDE (2 cột)'
            : 'Thả về bố cục Notebook (1 cột)',
        subtitle: 'Chuyển đổi giữa Notebook cuộn dọc và Split IDE kéo giãn',
        shortcut: getShortcutLabel('toggleLayout', isMac),
        run: () => {
          onToggleLayout();
          onClose();
        },
      },
      {
        id: 'cmd-focus',
        group: 'Lệnh nhanh',
        label: focusMode
          ? 'Thoát chế độ Tập trung (Focus Mode)'
          : 'Bật chế độ Tập trung (Focus Mode)',
        subtitle: 'Ẩn thanh trên và thanh icon để tập trung tối đa',
        shortcut: getShortcutLabel('toggleFocus', isMac),
        run: () => {
          onToggleFocusMode();
          onClose();
        },
      },
      {
        id: 'cmd-practice',
        group: 'Lệnh nhanh',
        label: 'Mở Kho Luyện Đề & Active Recall (LeetCode Gym)',
        subtitle: 'Ôn tập ngắt quãng 24h → 3d → 7d → 28d và luyện đề theo Chặng',
        run: () => {
          onClose();
          onSelectView('practice');
        },
      },
      {
        id: 'cmd-evolution',
        group: 'Lệnh nhanh',
        label: 'Mở Chế độ Bài toán Tiến hóa (1 Đề — Nhiều Cấp Độ)',
        subtitle: 'Luyện tối ưu thuật toán qua 3 chuỗi Tổng đoạn, Two Sum, Số nguyên tố',
        run: () => {
          onClose();
          onSelectView('evolution');
        },
      },
      {
        id: 'cmd-outline',
        group: 'Lệnh nhanh',
        label: 'Mở Mục lục 11 học phần (M1..M11)',
        subtitle: 'Duyệt và lọc toàn bộ 76 bài học & dự án',
        run: () => {
          onClose();
          onOpenOutline();
        },
      },
      {
        id: 'cmd-scratchpad',
        group: 'Lệnh nhanh',
        label: 'Mở Nháp code nhanh (Scratchpad)',
        subtitle: 'Chạy thử Python tự do bên cạnh mà không sửa main.py',
        run: () => {
          onClose();
          onOpenScratchpad();
        },
      },
      {
        id: 'cmd-notes',
        group: 'Lệnh nhanh',
        label: 'Mở Sổ ghi chú bài học hiện tại',
        subtitle: 'Ghi chú Markdown, thẻ #bay-hay-gap / #pythonic và tự kiểm tra',
        run: () => {
          onClose();
          onOpenNotes();
        },
      },
      {
        id: 'cmd-notes-hub',
        group: 'Lệnh nhanh',
        label: 'Mở Sổ Tay Cá Nhân (Tổng hợp 76 bài & Xuất .md)',
        subtitle: 'Tìm theo nội dung, lọc thẻ và xuất toàn bộ ghi chú thành Markdown',
        run: () => {
          onClose();
          onOpenNotesHub();
        },
      },
      {
        id: 'cmd-code-diff',
        group: 'Lệnh nhanh',
        label: 'Mở So sánh lời giải (Code Diff & AST Review)',
        subtitle: 'Đối chiếu song song với lời giải mẫu và đo SLOC / Nesting Depth',
        run: () => {
          onClose();
          onOpenCodeDiff();
        },
      },
      {
        id: 'cmd-focus-timer',
        group: 'Lệnh nhanh',
        label: 'Bắt đầu / Tạm dừng Nhịp Học Sâu (50/10)',
        subtitle: 'Bộ đếm chu kỳ học sâu trên Top Bar & Focus Mode',
        run: () => {
          onClose();
          onToggleFocusTimer();
        },
      },
      {
        id: 'cmd-dashboard',
        group: 'Lệnh nhanh',
        label: 'Đi tới Tổng quan tiến độ & Xuất .zip',
        subtitle: 'Xem tiến độ 10 học phần lõi và 22 huy hiệu dự án',
        run: () => {
          onSelectView('dashboard');
          onClose();
        },
      },
      {
        id: 'cmd-playground',
        group: 'Lệnh nhanh',
        label: 'Mở Python 3.14 Playground tự do',
        subtitle: 'Thử nghiệm input(), time.sleep() và vòng lặp',
        run: () => {
          onSelectView('playground');
          onClose();
        },
      },
    ];

    const lessonItems: PaletteItem[] = ALL_LESSON_METAS.map((lesson) => ({
      id: `lesson-${lesson.id}`,
      group: 'Bài học & Dự án',
      label: `${lesson.id} — ${lesson.titleVi}`,
      subtitle: moduleTitleMap.get(lesson.moduleId) ?? lesson.moduleId,
      run: () => {
        onSelectLesson(lesson.id);
        onClose();
      },
    }));

    const normalized = normalizeVietnamese(query.trim());
    const all = [...actions, ...lessonItems];
    if (!normalized) {
      return [...actions, ...lessonItems.slice(0, 12)];
    }

    return all
      .filter((item) =>
        normalizeVietnamese(`${item.label} ${item.subtitle}`).includes(
          normalized,
        ),
      )
      .slice(0, 24);
  }, [
    focusMode,
    isMac,
    layoutMode,
    moduleTitleMap,
    onClose,
    onOpenBackupModal,
    onOpenCodeDiff,
    onOpenNotes,
    onOpenNotesHub,
    onOpenOutline,
    onOpenScratchpad,
    onOpenShortcutsModal,
    onSelectLesson,
    onSelectView,
    onToggleFocusMode,
    onToggleFocusTimer,
    onToggleLayout,
    onToggleTheme,
    query,
    theme,
  ]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const clampedIndex = Math.min(selectedIndex, Math.max(0, items.length - 1));

  return (
    <div
      data-testid="command-palette-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Bảng lệnh nhanh Command Palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-3 pt-16 backdrop-blur-[2px] sm:pt-24"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-3.5 py-2.5">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className="h-4 w-4 shrink-0 text-[var(--text-muted)]"
          >
            <path
              d="M8.75 15a6.25 6.25 0 1 1 0-12.5 6.25 6.25 0 0 1 0 12.5Zm4.5-1.75 3.75 3.75"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>
          <input
            ref={inputRef}
            type="text"
            data-testid="command-palette-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) =>
                  items.length > 0 ? (prev + 1) % items.length : 0,
                );
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) =>
                  items.length > 0
                    ? (prev - 1 + items.length) % items.length
                    : 0,
                );
              } else if (e.key === 'Enter') {
                e.preventDefault();
                items[clampedIndex]?.run();
              }
            }}
            placeholder="Tìm bài học (76 bài), dự án hoặc lệnh nhanh..."
            className="flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
            Esc
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
              Không tìm thấy bài học hoặc lệnh phù hợp với &ldquo;{query}&rdquo;.
            </p>
          ) : (
            items.map((item, idx) => {
              const isSelected = idx === clampedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`palette-item-${item.id}`}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => item.run()}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition ${
                    isSelected
                      ? 'bg-[var(--accent-primary-soft)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                      {item.label}
                    </p>
                    <p className="truncate text-[11px] text-[var(--text-secondary)]">
                      {item.group} • {item.subtitle}
                    </p>
                  </div>
                  {item.shortcut && (
                    <kbd className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                      {item.shortcut}
                    </kbd>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
