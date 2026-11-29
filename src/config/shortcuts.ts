export type CoreShortcutActionId =
  | 'run'
  | 'grade'
  | 'commandPalette'
  | 'toggleFocus'
  | 'toggleLayout'
  | 'toggleTheme'
  | 'toggleShortcutsModal';

export type LessonShortcutAction =
  | 'run'
  | 'grade'
  | 'openVariables'
  | 'openCodeDiff'
  | 'toggleExerciseTimer';

export type AppActionId =
  | CoreShortcutActionId
  | LessonShortcutAction
  | 'toggleOutline'
  | 'toggleFiles'
  | 'toggleScratchpad'
  | 'toggleNotes'
  | 'openPlayground'
  | 'openDashboard'
  | 'openLesson'
  | 'openBackupModal'
  | 'toggleFocusTimer';

export interface CoreShortcutItem {
  id: string;
  actionId: CoreShortcutActionId;
  keys: readonly string[];
  altKeys?: readonly string[];
  labelVi: string;
  descriptionVi: string;
  scopeVi: string;
}

export interface EditorBuiltInShortcut {
  id: string;
  keys: readonly string[];
  labelVi: string;
}

/**
 * Nguồn dữ liệu duy nhất cho 7 phím tắt toàn cục cốt lõi.
 */
export const CORE_SHORTCUTS: CoreShortcutItem[] = [
  {
    id: 'core-run',
    actionId: 'run',
    keys: ['Mod', 'Enter'],
    labelVi: 'Chạy thử mã Python',
    descriptionVi:
      'Thực thi tệp main.py hiện tại trên Pyodide 3.14 và in kết quả ra Terminal.',
    scopeVi: 'Trong bài học / Editor',
  },
  {
    id: 'core-grade',
    actionId: 'grade',
    keys: ['Mod', 'Shift', 'Enter'],
    labelVi: 'Chấm bài tự động',
    descriptionVi:
      'Chấm bài theo 3 tầng (AST, bộ kiểm thử công khai/ẩn, góp ý mã sạch PEP 8).',
    scopeVi: 'Trong bài học / Editor',
  },
  {
    id: 'core-palette',
    actionId: 'commandPalette',
    keys: ['Mod', 'K'],
    labelVi: 'Mở Command Palette',
    descriptionVi:
      'Tìm nhanh bất kỳ bài học nào trong 76 bài (M1..M11) hoặc chạy lệnh giao diện.',
    scopeVi: 'Mọi nơi',
  },
  {
    id: 'core-focus',
    actionId: 'toggleFocus',
    keys: ['Alt', 'F'],
    altKeys: ['Esc'],
    labelVi: 'Bật/tắt chế độ Tập trung (Focus Mode)',
    descriptionVi:
      'Ẩn Top Bar và Icon Rail để tập trung tối đa vào bài học. Nhấn Esc hoặc Alt+F để thoát.',
    scopeVi: 'Mọi nơi',
  },
  {
    id: 'core-layout',
    actionId: 'toggleLayout',
    keys: ['Alt', '\\'],
    labelVi: 'Đổi bố cục Notebook ↔ Split IDE',
    descriptionVi:
      'Chuyển đổi giữa Notebook 1 cột cuộn tự nhiên và Split IDE 2 cột kéo giãn.',
    scopeVi: 'Trong bài học',
  },
  {
    id: 'core-theme',
    actionId: 'toggleTheme',
    keys: ['Alt', 'T'],
    labelVi: 'Đổi giao diện Sáng ↔ Tối',
    descriptionVi:
      'Chuyển đổi Google Colab Dark ↔ Colab Light kèm hiệu ứng loang tròn mượt.',
    scopeVi: 'Mọi nơi',
  },
  {
    id: 'core-shortcuts',
    actionId: 'toggleShortcutsModal',
    keys: ['Alt', '/'],
    altKeys: ['?'],
    labelVi: 'Mở/đóng nhanh bảng Phím tắt & Chạy lệnh',
    descriptionVi:
      'Mở hộp thoại 7 phím tắt cốt lõi và bấm trực tiếp vào từng dòng để chạy ngay.',
    scopeVi: 'Mọi nơi',
  },
];

/**
 * 4 phím tắt gốc tích hợp sẵn trong CodeMirror 6 (chỉ hiển thị tham khảo).
 */
export const EDITOR_BUILTIN_SHORTCUTS: EditorBuiltInShortcut[] = [
  { id: 'cm-tab', keys: ['Tab'], labelVi: 'Thụt lề 4 khoảng trắng' },
  { id: 'cm-comment', keys: ['Mod', '/'], labelVi: 'Bật/tắt chú thích #' },
  { id: 'cm-find', keys: ['Mod', 'F'], labelVi: 'Tìm & thay thế' },
  { id: 'cm-undo', keys: ['Mod', 'Z'], labelVi: 'Hoàn tác' },
];

const CORE_SHORTCUT_MAP = new Map<CoreShortcutActionId, CoreShortcutItem>(
  CORE_SHORTCUTS.map((item) => [item.actionId, item]),
);

export function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false;
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } })
      .userAgentData?.platform ??
    navigator.platform ??
    navigator.userAgent ??
    '';
  return /mac/i.test(platform);
}

export function formatKeyToken(
  token: string,
  isMac: boolean = isMacPlatform(),
): string {
  if (token === 'Mod') return isMac ? '⌘' : 'Ctrl';
  if (token === 'Alt') return isMac ? '⌥' : 'Alt';
  return token;
}

export function formatShortcutLabel(
  keys: readonly string[],
  isMac: boolean = isMacPlatform(),
): string {
  return keys.map((token) => formatKeyToken(token, isMac)).join('+');
}

export function getShortcutLabel(
  actionId: AppActionId,
  isMac: boolean = isMacPlatform(),
): string {
  const item = CORE_SHORTCUT_MAP.get(actionId as CoreShortcutActionId);
  if (!item) return '';
  return formatShortcutLabel(item.keys, isMac);
}

export function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }
  if (target.isContentEditable) {
    return true;
  }
  return Boolean(target.closest('.cm-editor'));
}

const CORE_ALT_CODE_MAP: Partial<Record<string, CoreShortcutActionId>> = {
  KeyF: 'toggleFocus',
  KeyT: 'toggleTheme',
  Backslash: 'toggleLayout',
  Slash: 'toggleShortcutsModal',
};

const CORE_ALT_KEY_MAP: Partial<Record<string, CoreShortcutActionId>> = {
  f: 'toggleFocus',
  t: 'toggleTheme',
  '\\': 'toggleLayout',
  '/': 'toggleShortcutsModal',
};

/**
 * Khớp CHÍNH XÁC 7 phím tắt toàn cục cốt lõi; mọi phím thừa đã bị loại bỏ hoàn toàn.
 */
export function matchGlobalShortcut(
  event: KeyboardEvent,
): CoreShortcutActionId | null {
  const mod = event.ctrlKey || event.metaKey;
  const keyLower = event.key.toLowerCase();
  const editable = isEditableElement(event.target);

  // 1. Mod (Ctrl / Cmd) combinations: Ctrl+K, Ctrl+Shift+Enter, Ctrl+Enter
  if (mod && !event.altKey) {
    if (event.code === 'KeyK' || keyLower === 'k') {
      return 'commandPalette';
    }
    if (event.code === 'Enter' || event.key === 'Enter') {
      if (event.shiftKey) {
        return 'grade';
      }
      // Inside CodeMirror 6 or inputs, CodeMirror handles Ctrl+Enter natively
      if (!editable) {
        return 'run';
      }
    }
    return null;
  }

  // 2. Single-key '?' outside text fields and CodeMirror 6
  if (!mod && !event.altKey && event.key === '?' && !editable) {
    return 'toggleShortcutsModal';
  }

  // 3. Alt / Option core combinations: Alt+F, Alt+\, Alt+T, Alt+/
  if (event.altKey && !mod && !event.shiftKey) {
    const fromCode = event.code ? CORE_ALT_CODE_MAP[event.code] : undefined;
    if (fromCode) return fromCode;

    const fromKey = CORE_ALT_KEY_MAP[keyLower];
    if (fromKey) return fromKey;
  }

  return null;
}
