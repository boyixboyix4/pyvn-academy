export type ShortcutCategoryId =
  | 'execution'
  | 'navigation'
  | 'workspace'
  | 'editor';

export type LessonShortcutAction =
  | 'run'
  | 'grade'
  | 'trace'
  | 'stop'
  | 'clearTerminal'
  | 'resetFiles'
  | 'tierConcept'
  | 'tierParsons'
  | 'tierChallenge'
  | 'openVariables'
  | 'openCodeDiff'
  | 'toggleExerciseTimer';

export type ShortcutActionId =
  | LessonShortcutAction
  | 'commandPalette'
  | 'prevLesson'
  | 'nextLesson'
  | 'openGuide'
  | 'toggleOutline'
  | 'toggleFiles'
  | 'toggleNotes'
  | 'toggleScratchpad'
  | 'toggleFocus'
  | 'toggleLayout'
  | 'toggleTheme'
  | 'toggleFocusTimer'
  | 'toggleShortcutsModal'
  | 'openBackupModal'
  | 'editorBuiltIn';

export interface ShortcutItem {
  id: string;
  actionId?: ShortcutActionId;
  category: ShortcutCategoryId;
  keys: readonly string[];
  altKeys?: readonly string[];
  labelVi: string;
  descriptionVi: string;
  scopeVi: string;
  tryable?: boolean;
}

export interface ShortcutGroup {
  id: ShortcutCategoryId;
  titleVi: string;
  subtitleVi: string;
  items: ShortcutItem[];
}

export const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    id: 'execution',
    titleVi: 'Thực thi & Kiểm thử Python',
    subtitleVi: 'Chạy mã, chấm bài 3 tầng, theo dõi từng dòng và kiểm soát Terminal',
    items: [
      {
        id: 'exec-run',
        actionId: 'run',
        category: 'execution',
        keys: ['Mod', 'Enter'],
        labelVi: 'Chạy thử mã Python',
        descriptionVi: 'Thực thi tệp main.py hiện tại và in kết quả ra Terminal.',
        scopeVi: 'Toàn trang / Editor',
        tryable: true,
      },
      {
        id: 'exec-grade',
        actionId: 'grade',
        category: 'execution',
        keys: ['Mod', 'Shift', 'Enter'],
        labelVi: 'Chấm bài tự động',
        descriptionVi:
          'Chạy bộ chấm 3 tầng (AST, kiểm thử công khai/ẩn, góp ý PEP 8).',
        scopeVi: 'Toàn trang / Editor',
        tryable: true,
      },
      {
        id: 'exec-trace',
        actionId: 'trace',
        category: 'execution',
        keys: ['Alt', 'S'],
        labelVi: 'Chạy từng dòng (Tracer)',
        descriptionVi:
          'Kích hoạt sys.settrace để xem từng bước lệnh và giá trị biến thay đổi.',
        scopeVi: 'Trong bài học',
        tryable: true,
      },
      {
        id: 'exec-stop',
        actionId: 'stop',
        category: 'execution',
        keys: ['Alt', 'X'],
        labelVi: 'Dừng chương trình (SIGINT)',
        descriptionVi:
          'Ngắt ngay vòng lặp vô hạn hoặc tác vụ đang chạy mà không đơ trình duyệt.',
        scopeVi: 'Khi đang chạy mã',
      },
      {
        id: 'exec-clear',
        actionId: 'clearTerminal',
        category: 'execution',
        keys: ['Alt', 'L'],
        labelVi: 'Xóa màn hình Terminal',
        descriptionVi: 'Làm sạch toàn bộ nội dung đầu ra hiện có trong Terminal.',
        scopeVi: 'Trong bài học',
        tryable: true,
      },
      {
        id: 'exec-reset',
        actionId: 'resetFiles',
        category: 'execution',
        keys: ['Alt', 'R'],
        labelVi: 'Khôi phục mã gốc',
        descriptionVi:
          'Đưa tệp mã nguồn của bài học về bộ khung starterFiles ban đầu.',
        scopeVi: 'Trong bài học',
      },
      {
        id: 'exec-diff',
        actionId: 'openCodeDiff',
        category: 'execution',
        keys: ['Alt', 'D'],
        labelVi: 'So sánh lời giải (Code Diff & AST)',
        descriptionVi:
          'Mở đối chiếu song song với lời giải chuẩn và đánh giá Pythonic bằng AST khi đã mở khóa.',
        scopeVi: 'Khi bài đã Pass / mở 3 gợi ý',
        tryable: true,
      },
      {
        id: 'exec-timer',
        actionId: 'toggleExerciseTimer',
        category: 'execution',
        keys: ['Alt', 'B'],
        labelVi: 'Bắt đầu / Tạm dừng Hẹn giờ bài tập',
        descriptionVi:
          'Bật hoặc tạm dừng đồng hồ đếm ngược cho bài tập hiện tại (Exercise Timebox).',
        scopeVi: 'Trong bài học',
        tryable: true,
      },
    ],
  },
  {
    id: 'navigation',
    titleVi: 'Điều hướng & Luồng học 4 tầng',
    subtitleVi: 'Di chuyển tức thì giữa 76 bài học, 3 tầng sư phạm và trang Hướng dẫn',
    items: [
      {
        id: 'nav-palette',
        actionId: 'commandPalette',
        category: 'navigation',
        keys: ['Mod', 'K'],
        labelVi: 'Mở Command Palette',
        descriptionVi:
          'Tìm nhanh bất kỳ bài học nào trong 76 bài (M1..M11) hoặc chạy lệnh giao diện.',
        scopeVi: 'Mọi nơi',
        tryable: true,
      },
      {
        id: 'nav-prev',
        actionId: 'prevLesson',
        category: 'navigation',
        keys: ['Alt', '←'],
        labelVi: 'Bài học trước',
        descriptionVi: 'Quay lại bài học hoặc dự án liền trước trong lộ trình.',
        scopeVi: 'Mọi nơi',
        tryable: true,
      },
      {
        id: 'nav-next',
        actionId: 'nextLesson',
        category: 'navigation',
        keys: ['Alt', '→'],
        labelVi: 'Bài học tiếp theo',
        descriptionVi: 'Tiến tới bài học hoặc dự án kế tiếp trong lộ trình.',
        scopeVi: 'Mọi nơi',
        tryable: true,
      },
      {
        id: 'nav-tier-1',
        actionId: 'tierConcept',
        category: 'navigation',
        keys: ['Alt', '1'],
        labelVi: 'Chuyển Tầng 1: Lý thuyết',
        descriptionVi: 'Mở nhanh phần Lý thuyết vi mô & Câu hỏi Dự đoán đầu ra.',
        scopeVi: 'Trong bài học',
        tryable: true,
      },
      {
        id: 'nav-tier-2',
        actionId: 'tierParsons',
        category: 'navigation',
        keys: ['Alt', '2'],
        labelVi: 'Chuyển Tầng 2: Xếp khối',
        descriptionVi:
          'Mở nhanh bài tập sắp xếp khối lệnh Parsons / Faded Parsons.',
        scopeVi: 'Khi bài có Parsons',
        tryable: true,
      },
      {
        id: 'nav-tier-3',
        actionId: 'tierChallenge',
        category: 'navigation',
        keys: ['Alt', '3'],
        labelVi: 'Chuyển Tầng 3: Thực hành',
        descriptionVi:
          'Mở nhanh đề bài tự động chấm, gợi ý 3 nấc và danh sách test case.',
        scopeVi: 'Trong bài học',
        tryable: true,
      },
      {
        id: 'nav-guide',
        actionId: 'openGuide',
        category: 'navigation',
        keys: ['Alt', 'G'],
        labelVi: 'Mở trang Hướng dẫn',
        descriptionVi:
          'Mở trung tâm cẩm nang tính năng và bảng phím tắt toàn diện.',
        scopeVi: 'Mọi nơi',
      },
    ],
  },
  {
    id: 'workspace',
    titleVi: 'Không gian Colab & Ngăn trượt',
    subtitleVi: 'Điều khiển Icon Rail, bố cục Notebook/Split, Focus Mode và Sáng/Tối',
    items: [
      {
        id: 'ws-outline',
        actionId: 'toggleOutline',
        category: 'workspace',
        keys: ['Alt', 'O'],
        labelVi: 'Mở/đóng Mục lục M1..M11',
        descriptionVi:
          'Bật ngăn trượt chứa 11 học phần, thanh tiến độ và ô lọc nhanh 76 bài.',
        scopeVi: 'Mọi nơi',
        tryable: true,
      },
      {
        id: 'ws-files',
        actionId: 'toggleFiles',
        category: 'workspace',
        keys: ['Alt', 'E'],
        labelVi: 'Mở/đóng Quản lý tệp ảo',
        descriptionVi:
          'Xem, tạo hoặc chuyển đổi các tệp Python trong MEMFS / IDBFS.',
        scopeVi: 'Trong bài học',
        tryable: true,
      },
      {
        id: 'ws-variables',
        actionId: 'openVariables',
        category: 'workspace',
        keys: ['Alt', 'V'],
        labelVi: 'Mở Trình xem biến {x}',
        descriptionVi:
          'Chuyển sang khung theo dõi biến và ngăn xếp lời gọi hàm sys.settrace.',
        scopeVi: 'Trong bài học',
        tryable: true,
      },
      {
        id: 'ws-scratchpad',
        actionId: 'toggleScratchpad',
        category: 'workspace',
        keys: ['Alt', 'P'],
        labelVi: 'Mở/đóng Scratchpad nháp code',
        descriptionVi:
          'Mở ngăn chạy thử Python tự do bên phải mà không làm bẩn main.py.',
        scopeVi: 'Mọi nơi',
        tryable: true,
      },
      {
        id: 'ws-notes',
        actionId: 'toggleNotes',
        category: 'workspace',
        keys: ['Alt', 'N'],
        labelVi: 'Mở/đóng Sổ ghi chú bài học',
        descriptionVi:
          'Ghi chú Markdown theo từng bài, gắn thẻ #bay-hay-gap / #pythonic và tự động lưu.',
        scopeVi: 'Trong bài học / Mọi nơi',
        tryable: true,
      },
      {
        id: 'ws-focus',
        actionId: 'toggleFocus',
        category: 'workspace',
        keys: ['Alt', 'F'],
        labelVi: 'Bật/tắt Focus Mode',
        descriptionVi:
          'Ẩn Top Bar và Icon Rail, trả 100% không gian cho bài đang học.',
        scopeVi: 'Mọi nơi',
        tryable: true,
      },
      {
        id: 'ws-focus-timer',
        actionId: 'toggleFocusTimer',
        category: 'workspace',
        keys: ['Alt', 'Shift', 'T'],
        labelVi: 'Bắt đầu / Tạm dừng Đồng hồ học sâu',
        descriptionVi:
          'Điều khiển chu kỳ học sâu 50/10 hoặc 25/5 ngay trên Top Bar / Focus Mode.',
        scopeVi: 'Mọi nơi',
        tryable: true,
      },
      {
        id: 'ws-layout',
        actionId: 'toggleLayout',
        category: 'workspace',
        keys: ['Alt', '\\'],
        labelVi: 'Đổi bố cục Notebook ↔ Split IDE',
        descriptionVi:
          'Chuyển đổi giữa 1 cột cuộn tự nhiên và 2 cột toàn màn hình có thanh kéo.',
        scopeVi: 'Trong bài học',
        tryable: true,
      },
      {
        id: 'ws-theme',
        actionId: 'toggleTheme',
        category: 'workspace',
        keys: ['Alt', 'T'],
        labelVi: 'Chuyển Sáng/Tối (View Transitions)',
        descriptionVi:
          'Đổi giữa Colab Dark và Colab Light kèm hiệu ứng sóng tròn mượt.',
        scopeVi: 'Mọi nơi',
        tryable: true,
      },
      {
        id: 'ws-shortcuts',
        actionId: 'toggleShortcutsModal',
        category: 'workspace',
        keys: ['Alt', '/'],
        altKeys: ['Shift', '?'],
        labelVi: 'Mở bảng tra cứu phím tắt nhanh',
        descriptionVi:
          'Hiện hộp thoại tra nhanh phím tắt (nhấn ? khi không gõ văn bản hoặc Alt+/).',
        scopeVi: 'Mọi nơi',
        tryable: true,
      },
      {
        id: 'ws-backup',
        actionId: 'openBackupModal',
        category: 'workspace',
        keys: ['Alt', 'Shift', 'B'],
        labelVi: 'Mở Sao lưu & Đồng bộ đa lớp',
        descriptionVi:
          'Xuất/nhập JSON, tự lưu tệp cố định trên máy và đồng bộ GitHub Secret Gist.',
        scopeVi: 'Mọi nơi',
        tryable: true,
      },
    ],
  },
  {
    id: 'editor',
    titleVi: 'Soạn thảo trong CodeMirror 6',
    subtitleVi: 'Các phím tắt biên tập mã chuẩn IDE tích hợp sẵn trong trình soạn thảo',
    items: [
      {
        id: 'ed-tab',
        actionId: 'editorBuiltIn',
        category: 'editor',
        keys: ['Tab'],
        altKeys: ['Shift', 'Tab'],
        labelVi: 'Thụt lề / Giảm thụt lề',
        descriptionVi:
          'Thụt vào hoặc lùi ra 4 khoảng trắng chuẩn PEP 8 cho dòng hoặc vùng chọn.',
        scopeVi: 'CodeMirror 6',
      },
      {
        id: 'ed-comment',
        actionId: 'editorBuiltIn',
        category: 'editor',
        keys: ['Mod', '/'],
        labelVi: 'Bật/tắt chú thích (#)',
        descriptionVi:
          'Thêm hoặc gỡ dấu # nhanh cho một dòng hay nhiều dòng đang chọn.',
        scopeVi: 'CodeMirror 6',
      },
      {
        id: 'ed-find',
        actionId: 'editorBuiltIn',
        category: 'editor',
        keys: ['Mod', 'F'],
        labelVi: 'Tìm kiếm & Thay thế',
        descriptionVi: 'Mở thanh tìm kiếm từ khóa ngay trong khung soạn mã.',
        scopeVi: 'CodeMirror 6',
      },
      {
        id: 'ed-undo',
        actionId: 'editorBuiltIn',
        category: 'editor',
        keys: ['Mod', 'Z'],
        altKeys: ['Mod', 'Shift', 'Z'],
        labelVi: 'Hoàn tác / Làm lại',
        descriptionVi:
          'Quay lại hoặc khôi phục các bước chỉnh sửa mã nguồn trước đó.',
        scopeVi: 'CodeMirror 6',
      },
      {
        id: 'ed-move-line',
        actionId: 'editorBuiltIn',
        category: 'editor',
        keys: ['Alt', '↑'],
        altKeys: ['Alt', '↓'],
        labelVi: 'Di chuyển dòng lên / xuống',
        descriptionVi:
          'Đẩy nhanh dòng lệnh hiện tại hoặc vùng đang chọn lên trên/xuống dưới.',
        scopeVi: 'CodeMirror 6',
      },
    ],
  },
];

export const ALL_SHORTCUTS: ShortcutItem[] = SHORTCUT_GROUPS.flatMap(
  (group) => group.items,
);

const ACTION_SHORTCUT_MAP = new Map<ShortcutActionId, ShortcutItem>();
for (const item of ALL_SHORTCUTS) {
  if (item.actionId && item.actionId !== 'editorBuiltIn') {
    ACTION_SHORTCUT_MAP.set(item.actionId, item);
  }
}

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

export function getShortcutByAction(
  actionId: ShortcutActionId,
): ShortcutItem | undefined {
  return ACTION_SHORTCUT_MAP.get(actionId);
}

export function getShortcutLabel(
  actionId: ShortcutActionId,
  isMac: boolean = isMacPlatform(),
): string {
  const item = ACTION_SHORTCUT_MAP.get(actionId);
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

export function isPlainTextInput(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }
  return target.isContentEditable;
}

const ALT_CODE_MAP: Record<string, ShortcutActionId> = {
  KeyS: 'trace',
  KeyX: 'stop',
  KeyL: 'clearTerminal',
  KeyR: 'resetFiles',
  KeyD: 'openCodeDiff',
  KeyG: 'openGuide',
  KeyO: 'toggleOutline',
  KeyE: 'toggleFiles',
  KeyV: 'openVariables',
  KeyP: 'toggleScratchpad',
  KeyN: 'toggleNotes',
  KeyF: 'toggleFocus',
  KeyT: 'toggleTheme',
  KeyB: 'toggleExerciseTimer',
  Backslash: 'toggleLayout',
  Slash: 'toggleShortcutsModal',
  Digit1: 'tierConcept',
  Digit2: 'tierParsons',
  Digit3: 'tierChallenge',
};

const ALT_KEY_MAP: Record<string, ShortcutActionId> = {
  s: 'trace',
  x: 'stop',
  l: 'clearTerminal',
  r: 'resetFiles',
  d: 'openCodeDiff',
  g: 'openGuide',
  o: 'toggleOutline',
  e: 'toggleFiles',
  v: 'openVariables',
  p: 'toggleScratchpad',
  n: 'toggleNotes',
  f: 'toggleFocus',
  t: 'toggleTheme',
  b: 'toggleExerciseTimer',
  '\\': 'toggleLayout',
  '/': 'toggleShortcutsModal',
  '1': 'tierConcept',
  '2': 'tierParsons',
  '3': 'tierChallenge',
};

export function matchGlobalShortcut(
  event: KeyboardEvent,
): ShortcutActionId | null {
  const mod = event.ctrlKey || event.metaKey;
  const keyLower = event.key.toLowerCase();
  const editable = isEditableElement(event.target);

  // 1. Mod (Ctrl / Cmd) combinations
  if (mod && !event.altKey) {
    if (event.code === 'KeyK' || keyLower === 'k') {
      return 'commandPalette';
    }
    if (event.code === 'Enter' || event.key === 'Enter') {
      if (event.shiftKey) {
        return 'grade';
      }
      // Inside CodeMirror 6 or forms, CodeMirror/form handles Ctrl+Enter directly
      if (!editable) {
        return 'run';
      }
    }
    return null;
  }

  // 2. Single-key Shift+? outside text fields and CodeMirror 6
  if (!mod && !event.altKey && event.key === '?' && !editable) {
    return 'toggleShortcutsModal';
  }

  // 3. Alt / Option combinations (do not hijack Alt+Up/Down used by CodeMirror line move)
  if (event.altKey && !mod) {
    if (event.key === 'ArrowLeft' || event.code === 'ArrowLeft') {
      return isPlainTextInput(event.target) ? null : 'prevLesson';
    }
    if (event.key === 'ArrowRight' || event.code === 'ArrowRight') {
      return isPlainTextInput(event.target) ? null : 'nextLesson';
    }

    if (event.shiftKey) {
      if (event.code === 'KeyT' || keyLower === 't') {
        return 'toggleFocusTimer';
      }
      if (event.code === 'KeyB' || keyLower === 'b') {
        return 'openBackupModal';
      }
      return null;
    }

    const fromCode = event.code ? ALT_CODE_MAP[event.code] : undefined;
    if (fromCode) return fromCode;

    const fromKey = ALT_KEY_MAP[keyLower];
    if (fromKey) return fromKey;
  }

  return null;
}
