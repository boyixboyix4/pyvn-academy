import { afterEach, describe, expect, it } from 'vitest';
import {
  CORE_SHORTCUTS,
  getShortcutLabel,
  matchGlobalShortcut,
} from './shortcuts';

describe('Hệ thống 7 phím tắt cốt lõi (src/config/shortcuts.ts)', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('chỉ giữ chính xác 7 phím tắt cốt lõi trong CORE_SHORTCUTS', () => {
    expect(CORE_SHORTCUTS).toHaveLength(7);
    const ids = CORE_SHORTCUTS.map((s) => s.actionId);
    expect(ids).toEqual([
      'run',
      'grade',
      'commandPalette',
      'toggleFocus',
      'toggleLayout',
      'toggleTheme',
      'toggleShortcutsModal',
    ]);

    // Các action ngoài 7 phím cốt lõi không còn nhãn phím tắt
    expect(getShortcutLabel('run', false)).toBe('Ctrl+Enter');
    expect(getShortcutLabel('toggleOutline', false)).toBe('');
    expect(getShortcutLabel('toggleScratchpad', false)).toBe('');
    expect(getShortcutLabel('openBackupModal', false)).toBe('');
  });

  it('khớp đúng 7 phím cốt lõi và chặn hoàn toàn các phím thừa đã xóa', () => {
    // 7 phím cốt lõi khớp chuẩn
    expect(
      matchGlobalShortcut(
        new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true }),
      ),
    ).toBe('run');
    expect(
      matchGlobalShortcut(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          ctrlKey: true,
          shiftKey: true,
        }),
      ),
    ).toBe('grade');
    expect(
      matchGlobalShortcut(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true }),
      ),
    ).toBe('commandPalette');
    expect(
      matchGlobalShortcut(
        new KeyboardEvent('keydown', { key: 'f', altKey: true }),
      ),
    ).toBe('toggleFocus');
    expect(
      matchGlobalShortcut(
        new KeyboardEvent('keydown', { key: '\\', altKey: true }),
      ),
    ).toBe('toggleLayout');
    expect(
      matchGlobalShortcut(
        new KeyboardEvent('keydown', { key: 't', altKey: true }),
      ),
    ).toBe('toggleTheme');
    expect(
      matchGlobalShortcut(
        new KeyboardEvent('keydown', { key: '/', altKey: true }),
      ),
    ).toBe('toggleShortcutsModal');
    expect(
      matchGlobalShortcut(new KeyboardEvent('keydown', { key: '?' })),
    ).toBe('toggleShortcutsModal');

    // Tất cả phím đã xóa phải trả về null
    const removedCombos: KeyboardEventInit[] = [
      { key: '1', altKey: true },
      { key: '2', altKey: true },
      { key: '3', altKey: true },
      { key: 'ArrowLeft', altKey: true },
      { key: 'ArrowRight', altKey: true },
      { key: 'o', altKey: true },
      { key: 'e', altKey: true },
      { key: 'v', altKey: true },
      { key: 'p', altKey: true },
      { key: 'n', altKey: true },
      { key: 'g', altKey: true },
      { key: 's', altKey: true },
      { key: 'x', altKey: true },
      { key: 'l', altKey: true },
      { key: 'r', altKey: true },
      { key: 'd', altKey: true },
      { key: 'b', altKey: true },
      { key: 'B', altKey: true, shiftKey: true },
      { key: 'T', altKey: true, shiftKey: true },
    ];

    for (const init of removedCombos) {
      expect(
        matchGlobalShortcut(new KeyboardEvent('keydown', init)),
      ).toBeNull();
    }
  });
});
