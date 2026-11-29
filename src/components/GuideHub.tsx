import { useMemo, useState } from 'react';
import {
  formatKeyToken,
  formatShortcutLabel,
  getShortcutLabel,
  isMacPlatform,
  SHORTCUT_GROUPS,
  type ShortcutActionId,
} from '../config/shortcuts';

export interface GuideHubProps {
  onRunAction: (actionId: ShortcutActionId) => void;
  onOpenLesson: () => void;
  onOpenDashboard: () => void;
  onOpenPlayground: () => void;
}

interface UiAnatomyItem {
  id: string;
  badge: string;
  titleVi: string;
  locationVi: string;
  descriptionVi: string;
  shortcutAction?: ShortcutActionId;
}

interface FeatureGuideItem {
  id: string;
  tag: string;
  titleVi: string;
  summaryVi: string;
  tipVi: string;
  ctaLabel?: string;
  ctaType?: 'lesson' | 'dashboard' | 'playground' | 'scratchpad';
}

interface TipGuideItem {
  id: string;
  titleVi: string;
  descriptionVi: string;
  comboKeys?: readonly (readonly string[])[];
}

const UI_ANATOMY_ITEMS: UiAnatomyItem[] = [
  {
    id: 'rail-outline',
    badge: '☰',
    titleVi: 'Mục lục 11 Học phần (Outline)',
    locationVi: 'Icon Rail bên trái • Trên cùng',
    descriptionVi:
      'Mở ngăn trượt danh sách toàn bộ 76 bài học & dự án từ M1 đến M11, có ô lọc tiếng Việt không dấu/có dấu và thanh tiến độ từng học phần.',
    shortcutAction: 'toggleOutline',
  },
  {
    id: 'rail-files',
    badge: '📁',
    titleVi: 'Quản lý Tệp ảo (MEMFS / IDBFS)',
    locationVi: 'Icon Rail bên trái • Mục thứ 2',
    descriptionVi:
      'Xem, tạo hoặc xóa nhanh các tệp Python phụ trợ (như utils.py, data.json) ngay trong môi trường ảo của bài học.',
    shortcutAction: 'toggleFiles',
  },
  {
    id: 'rail-variables',
    badge: '{x}',
    titleVi: 'Trình theo dõi Biến (sys.settrace)',
    locationVi: 'Icon Rail bên trái • Mục thứ 3',
    descriptionVi:
      'Chạy từng dòng mã và trực quan hóa giá trị biến cục bộ/toàn cục, ngăn xếp lời gọi hàm (Call Stack) và stdout tích lũy.',
    shortcutAction: 'openVariables',
  },
  {
    id: 'rail-scratchpad',
    badge: '</>',
    titleVi: 'Nháp code nhanh (Scratchpad)',
    locationVi: 'Icon Rail bên trái • Mục thứ 4',
    descriptionVi:
      'Ngăn nháp Python độc lập trượt bên phải để thử vài dòng code tự do mà không làm bẩn main.py hay kết quả chấm bài.',
    shortcutAction: 'toggleScratchpad',
  },
  {
    id: 'rail-notes',
    badge: '📝',
    titleVi: 'Sổ ghi chú bài học (Per-lesson Notes)',
    locationVi: 'Icon Rail bên trái • Mục thứ 5',
    descriptionVi:
      'Viết/xem trước Markdown theo từng bài, gắn thẻ #bay-hay-gap / #pythonic / #can-on và lưu lỗi/mẹo 1 chạm.',
    shortcutAction: 'toggleNotes',
  },
  {
    id: 'rail-shortcuts',
    badge: '?',
    titleVi: 'Tra cứu Phím tắt Nhanh',
    locationVi: 'Icon Rail bên trái • Phía dưới',
    descriptionVi:
      'Bật hộp thoại tra cứu nhanh toàn bộ phím tắt ngay trên màn hình hiện tại mà không làm gián đoạn code đang viết.',
    shortcutAction: 'toggleShortcutsModal',
  },
  {
    id: 'rail-focus',
    badge: '⛶',
    titleVi: 'Chế độ Tập trung (Focus Mode)',
    locationVi: 'Icon Rail bên trái • Góc dưới cùng',
    descriptionVi:
      'Ẩn hoàn toàn Top Bar và Icon Rail, trả 100% không gian màn hình cho bài đang học. Nhấn Esc/Alt+F hoặc nút nổi để thoát.',
    shortcutAction: 'toggleFocus',
  },
  {
    id: 'top-palette',
    badge: '⌘/Ctrl+K',
    titleVi: 'Command Palette & Chuyển Sáng/Tối',
    locationVi: 'Top Bar góc phải',
    descriptionVi:
      'Tìm và nhảy tới bất kỳ bài nào trong 76 bài chỉ bằng bàn phím, hoặc chuyển đổi Colab Dark ↔ Colab Light với hiệu ứng sóng tròn mượt.',
    shortcutAction: 'commandPalette',
  },
  {
    id: 'top-status',
    badge: 'COOP/Py 3.14',
    titleVi: 'Cụm chỉ báo Runtime & Đệm Pyodide',
    locationVi: 'Top Bar góc phải (kiểu RAM/Disk Colab)',
    descriptionVi:
      'Hiển thị trạng thái Cross-Origin Isolation (cho phép input() tiếng Việt tương tác & dừng vòng lặp vô hạn) cùng tiến độ lưu đệm Service Worker.',
  },
];

const FEATURE_GUIDES: FeatureGuideItem[] = [
  {
    id: 'feat-4-tiers',
    tag: 'Sư phạm 4 tầng',
    titleVi: 'Luồng học 4 tầng chống "Tutorial Hell"',
    summaryVi:
      'Mỗi bài học đi qua 4 bước khoa học: (1) Lý thuyết vi mô + Câu hỏi Dự đoán đầu ra (Predict Quiz) → (2) Xếp khối Parsons / Faded Parsons → (3) Tự gõ mã chấm tự động kèm Gợi ý 3 nấc tăng dần → (4) 22 Dự án thực chiến.',
    tipVi:
      'Mẹo: Nếu đã tự tin ở Tầng 2, bạn có thể bấm nút "Chuyển sang tự gõ mã →" để vào thẳng Tầng 3 thực hành.',
    ctaLabel: 'Quay lại bài học',
    ctaType: 'lesson',
  },
  {
    id: 'feat-grader-vierror',
    tag: 'Chấm tự động & Sửa lỗi',
    titleVi: 'Visual Challenge Canvas, Tự động Gợi ý & So sánh từng dòng (Diff)',
    summaryVi:
      'Đề bài Tầng 3 hiển thị trực quan bằng Checklist động và Minh họa Vào ➔ Ra (I/O Preview). Khi bấm Chấm bài chưa đạt, thẻ Auto-Hint hiện ngay phía trên kèm Line-by-line Diff chỉ rõ từng ký tự lệch (khoảng trắng, hoa/thường, dấu câu), thẻ lỗi ViErrorCard và tự mở dần Gợi ý mức 1 → 2.',
    tipVi:
      'Mẹo: Khi thử từ 3 lần trở lên, bạn có nút mở Khung điền khuyết (...) để tự hoàn thiện mà không làm lộ đáp án trọn vẹn.',
  },
  {
    id: 'feat-vfs',
    tag: 'Hệ tệp ảo',
    titleVi: 'Phân biệt MEMFS (tạm) và IDBFS (bền vững)',
    summaryVi:
      'Các bài tập ngắn (M1–M8) dùng MEMFS chạy siêu nhanh trên RAM; các dự án lưu trữ dữ liệu thực (M9 như Nhật ký Chi tiêu JSON/CSV) dùng IDBFS tự đồng bộ xuống IndexedDB của trình duyệt để không mất file khi tải lại trang.',
    tipVi:
      'Mẹo: Toàn bộ mã bài học của bạn còn được tự động sao lưu cục bộ qua localStorage + IndexedDB.',
  },
  {
    id: 'feat-tracer',
    tag: 'Trực quan hóa',
    titleVi: 'Chạy từng dòng với sys.settrace (tối đa 1.000 bước)',
    summaryVi:
      'Nhấn nút "Chạy từng dòng" hoặc phím Alt+S / icon {x} để xem Python thực thi từng dòng một, quan sát biến cập nhật theo thời gian thực, ngăn xếp Call Stack và kéo thanh trượt tới/lui từng bước.',
    tipVi:
      'Mẹo: Rất hữu ích khi gỡ lỗi vòng lặp while/for, đệ quy hoặc hiểu phép gán biến trong Python.',
  },
  {
    id: 'feat-layouts',
    tag: 'Bố cục thông minh',
    titleVi: 'Dung hòa Notebook 1 cột & Split IDE 2 cột kéo giãn',
    summaryVi:
      'Chế độ Notebook (max-w-4xl) cuộn dọc tự nhiên như Google Colab, lý tưởng để đọc lý thuyết và làm Quiz. Chế độ Split IDE khóa 2 cột toàn màn hình kèm thanh kéo ở giữa, tối ưu khi vừa đọc đề/test case vừa viết code.',
    tipVi:
      'Mẹo: Bấm nút ◫ hoặc Alt+\\ để Ghim/Thả bố cục bất kỳ lúc nào.',
  },
  {
    id: 'feat-sandbox-playground',
    tag: 'Thực nghiệm mở rộng',
    titleVi: 'DOM Sandbox (M11), Scratchpad & Playground tự do',
    summaryVi:
      'Học phần M11 render trực tiếp thẻ HTML/CSS từ Python vào khung DOM Sandbox cô lập theo theme Sáng/Tối. Scratchpad mở nhanh bên cạnh bài học, còn Playground cung cấp 4 kịch bản kiểm thử nhanh (input tiếng Việt, time.sleep, vòng lặp vô hạn).',
    tipVi:
      'Mẹo: Mở Playground khi muốn thử nghiệm ý tưởng mới với bộ test stdin có sẵn.',
    ctaLabel: 'Mở Playground',
    ctaType: 'playground',
  },
  {
    id: 'feat-dashboard-zip',
    tag: 'Sao lưu & Xuất mã',
    titleVi: 'Sao lưu Đa lớp, Đồng bộ GitHub Gist, PWA & Xuất .zip',
    summaryVi:
      'Dữ liệu học (76 bài, mã nguồn, IDBFS, ghi chú, thống kê thời gian & lịch sử refactor) có thể xuất/nhập JSON (Gộp thông minh hoặc Ghi đè), tự động ghi vào 1 tệp cố định trên máy (File System Access API), tự tải theo mốc, hoặc đồng bộ ngầm qua GitHub Secret Gist.',
    tipVi:
      'Mẹo: Nhấn Alt+Shift+B bất cứ lúc nào để mở hộp thoại Sao lưu & Đồng bộ; GitHub Token chỉ lưu riêng cục bộ và không bao giờ lọt vào tệp sao lưu.',
    ctaLabel: 'Xem Tổng quan tiến độ',
    ctaType: 'dashboard',
  },
  {
    id: 'feat-code-diff-ast',
    tag: 'Tăng tốc tư duy',
    titleVi: 'So sánh Lời giải (Code Diff) & Đánh giá AST Pythonic',
    summaryVi:
      'Sau khi Pass 100% (hoặc mở đủ 3 nấc gợi ý), mở màn hình Code Diff Song song / Unified (Alt+D) kèm bộ phân tích AST Python 3.14 đo SLOC, Max Nesting Depth, nhận diện kỹ thuật Pythonic và lưu lịch sử Refactor.',
    tipVi:
      'Mẹo: Bấm "Lưu mẹo vào sổ" ngay cạnh gợi ý Pythonic để chép thẳng vào ghi chú của bài học.',
  },
  {
    id: 'feat-notes-and-timers',
    tag: 'Ghi chú & Kỷ luật',
    titleVi: 'Sổ Ghi Chú 1 Chạm, Bộ Đôi Đồng Hồ & Khóa chuyển bài Kỷ luật',
    summaryVi:
      'Lưu lỗi trực tiếp từ ViErrorCard với 1 cú bấm và xuất sổ tay ra .md. Khi bật Hẹn giờ bài tập (Alt+B) cùng tùy chọn "Khóa kỷ luật", hệ thống khóa chuyển sang bài khác cho đến khi bạn Pass 100% hoặc hết giờ 00:00 (trong lúc đó vẫn Chạy thử & Chấm bài thoải mái). Nhấn Esc hoặc Alt+F để thoát Focus Mode.',
    tipVi:
      'Mẹo: Hoàn thành bài đạt Pass 100% sẽ mở khóa chuyển bài tức thì kèm lưu kỷ lục thời gian giải.',
  },
];

const TIPS_AND_TROUBLESHOOTING: TipGuideItem[] = [
  {
    id: 'tip-golden-combo',
    titleVi: 'Combo phím tắt vàng để học 1 bài không cần chạm chuột',
    descriptionVi:
      'Mở bài bằng Command Palette → đọc Lý thuyết → sang Xếp khối → vào Thực hành (tự tách Split IDE) → chạy thử → soi biến → chấm bài tự động → sang bài tiếp theo.',
    comboKeys: [
      ['Mod', 'K'],
      ['Alt', '1'],
      ['Alt', '2'],
      ['Alt', '3'],
      ['Mod', 'Enter'],
      ['Alt', 'S'],
      ['Mod', 'Shift', 'Enter'],
      ['Alt', '→'],
    ],
  },
  {
    id: 'tip-offline',
    titleVi: 'Học ngoại tuyến (Offline) sau khi đệm Pyodide 100%',
    descriptionVi:
      'Khi cụm chỉ báo góc phải hiện "Đệm 100%", Service Worker đã lưu sẵn lõi Pyodide 3.14 (.wasm & python_stdlib.zip) vào bộ nhớ trình duyệt. Từ lần mở sau, Python khởi chạy gần như tức thì kể cả khi mạng yếu.',
  },
  {
    id: 'tip-hard-reload',
    titleVi: 'Khi nào cần tải lại cứng (Ctrl+Shift+R / Ctrl+F5)?',
    descriptionVi:
      'Nếu vừa có bản cập nhật giao diện mới mà trình duyệt vẫn hiển thị giao diện cũ, hoặc trạng thái góc phải chưa chuyển sang "COOP/COEP: Đã bật", hãy nhấn Ctrl+Shift+R (macOS: ⌘+Shift+R) để nạp lại phiên bản mới nhất.',
  },
  {
    id: 'tip-infinite-loop',
    titleVi: 'Xử lý khi viết nhầm vòng lặp vô hạn (while True)',
    descriptionVi:
      'Nhấn ngay nút Dừng (hoặc Alt+X). Worker sẽ nhận tín hiệu ngắt SIGINT tức thì; nếu Python đang kẹt ở mức C/WASM và không phản hồi sau 1.5 giây, hệ thống tự động tái khởi tạo Worker mới sạch sẽ mà không làm treo tab.',
  },
];

function normalizeVietnamese(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function GuideHub({
  onRunAction,
  onOpenLesson,
  onOpenDashboard,
  onOpenPlayground,
}: GuideHubProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const isMac = useMemo(() => isMacPlatform(), []);
  const normalizedQuery = normalizeVietnamese(searchQuery.trim());

  const filteredAnatomy = useMemo(() => {
    if (!normalizedQuery) return UI_ANATOMY_ITEMS;
    return UI_ANATOMY_ITEMS.filter((item) => {
      const shortcutText = item.shortcutAction
        ? getShortcutLabel(item.shortcutAction, isMac)
        : '';
      return normalizeVietnamese(
        `${item.titleVi} ${item.locationVi} ${item.descriptionVi} ${shortcutText}`,
      ).includes(normalizedQuery);
    });
  }, [isMac, normalizedQuery]);

  const filteredShortcutGroups = useMemo(() => {
    if (!normalizedQuery) return SHORTCUT_GROUPS;
    return SHORTCUT_GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        const keyText = [
          formatShortcutLabel(item.keys, isMac),
          item.altKeys ? formatShortcutLabel(item.altKeys, isMac) : '',
        ].join(' ');
        return normalizeVietnamese(
          `${group.titleVi} ${item.labelVi} ${item.descriptionVi} ${item.scopeVi} ${keyText}`,
        ).includes(normalizedQuery);
      }),
    })).filter((group) => group.items.length > 0);
  }, [isMac, normalizedQuery]);

  const filteredFeatures = useMemo(() => {
    if (!normalizedQuery) return FEATURE_GUIDES;
    return FEATURE_GUIDES.filter((item) =>
      normalizeVietnamese(
        `${item.tag} ${item.titleVi} ${item.summaryVi} ${item.tipVi}`,
      ).includes(normalizedQuery),
    );
  }, [normalizedQuery]);

  const filteredTips = useMemo(() => {
    if (!normalizedQuery) return TIPS_AND_TROUBLESHOOTING;
    return TIPS_AND_TROUBLESHOOTING.filter((item) =>
      normalizeVietnamese(`${item.titleVi} ${item.descriptionVi}`).includes(
        normalizedQuery,
      ),
    );
  }, [normalizedQuery]);

  const totalMatches =
    filteredAnatomy.length +
    filteredShortcutGroups.reduce((acc, g) => acc + g.items.length, 0) +
    filteredFeatures.length +
    filteredTips.length;

  return (
    <section
      data-testid="guide-hub"
      aria-label="Trung tâm Hướng dẫn và Phím tắt PyVN Academy"
      className="mx-auto max-w-5xl space-y-8 px-4 py-6 pb-16 sm:px-6"
    >
      {/* Hero & Instant Search */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center rounded-full bg-[var(--accent-colab-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-colab)]">
              Hướng dẫn &amp; Phím tắt toàn tập (100%)
            </span>
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Làm chủ Không gian học PyVN Academy
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Tổng hợp đầy đủ giải phẫu giao diện Google Colab, toàn bộ phím tắt
              thực hành ({isMac ? 'nhãn macOS ⌘ / ⌥' : 'nhãn Windows / Linux Ctrl / Alt'})
              và cẩm nang sử dụng 100% tính năng học Python 3.14 trên trình duyệt.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenLesson}
              className="rounded-lg bg-[var(--accent-primary-solid)] px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90"
            >
              Vào học ngay →
            </button>
            <button
              type="button"
              onClick={() => onRunAction('toggleShortcutsModal')}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-colab)]"
            >
              Bật Popup phím tắt ({getShortcutLabel('toggleShortcutsModal', isMac)})
            </button>
          </div>
        </div>

        {/* Search + Quick Anchors */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <input
              type="search"
              data-testid="guide-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm nhanh tính năng, phím tắt (vd: Alt+T, Ctrl+Shift+Enter, IDBFS, Focus)..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <a
              href="#guide-anatomy"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              1. Giao diện
            </a>
            <a
              href="#guide-shortcuts"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              2. Phím tắt
            </a>
            <a
              href="#guide-features"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              3. Tính năng
            </a>
            <a
              href="#guide-tips"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            >
              4. Mẹo &amp; Sự cố
            </a>
          </div>
        </div>
      </div>

      {totalMatches === 0 && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-xs text-[var(--text-secondary)]">
          Không tìm thấy mục hướng dẫn hoặc phím tắt phù hợp với &ldquo;{searchQuery}&rdquo;.
        </div>
      )}

      {/* Khu vực 1 — Bản đồ Giao diện (UI Anatomy) */}
      {filteredAnatomy.length > 0 && (
        <div id="guide-anatomy" className="space-y-3 scroll-mt-16">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[var(--text-primary)]">
                1. Bản đồ Giao diện Google Colab (UI Anatomy)
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Giải thích công dụng từng biểu tượng trên dải Icon Rail bên trái
                và cụm trạng thái trên Top Bar.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredAnatomy.map((item) => {
              const shortcutLabel = item.shortcutAction
                ? getShortcutLabel(item.shortcutAction, isMac)
                : '';

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-9 min-w-[36px] shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-1.5 font-mono text-xs font-bold text-[var(--accent-colab)]">
                      {item.badge}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                          {item.titleVi}
                        </h4>
                        {shortcutLabel && (
                          <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-primary)]">
                            {shortcutLabel}
                          </kbd>
                        )}
                      </div>
                      <p className="text-[11px] font-medium text-[var(--accent-primary)]">
                        {item.locationVi}
                      </p>
                      <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                        {item.descriptionVi}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Khu vực 2 — Bảng Phím Tắt Toàn Tập (100% Shortcuts) */}
      {filteredShortcutGroups.length > 0 && (
        <div id="guide-shortcuts" className="space-y-4 scroll-mt-16">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              2. Bảng Phím Tắt Toàn Tập (100% Shortcuts)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Các tổ hợp phím được gắn sự kiện thật và tự động giữ an toàn khi
              bạn đang gõ văn bản hoặc code.
            </p>
          </div>

          <div className="space-y-5">
            {filteredShortcutGroups.map((group) => (
              <div
                key={group.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
              >
                <div className="mb-3 border-b border-[var(--border-subtle)] pb-2.5">
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">
                    {group.titleVi}
                  </h4>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {group.subtitleVi}
                  </p>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {group.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {item.labelVi}
                          </span>
                          <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                            {item.scopeVi}
                          </span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                          {item.descriptionVi}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <div className="flex flex-wrap items-center justify-end gap-1">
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
                              <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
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
                        {item.tryable && item.actionId && (
                          <button
                            type="button"
                            onClick={() => onRunAction(item.actionId!)}
                            className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[10px] font-medium text-[var(--accent-primary)] transition hover:border-[var(--accent-primary)]"
                          >
                            Thử ngay
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Khu vực 3 — Cẩm nang Làm chủ 100% Tính năng */}
      {filteredFeatures.length > 0 && (
        <div id="guide-features" className="space-y-3 scroll-mt-16">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              3. Cẩm nang Làm chủ 100% Tính năng
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Hiểu rõ cơ chế sư phạm, trình chấm, hệ tệp ảo và các công cụ thực
              hành của PyVN Academy.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredFeatures.map((feat) => (
              <div
                key={feat.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
              >
                <div className="space-y-2">
                  <span className="inline-block rounded bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-primary)]">
                    {feat.tag}
                  </span>
                  <h4 className="text-sm font-bold text-[var(--text-primary)]">
                    {feat.titleVi}
                  </h4>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {feat.summaryVi}
                  </p>
                </div>

                <div className="space-y-2 border-t border-[var(--border-subtle)] pt-2.5">
                  <p className="text-[11px] leading-relaxed text-[var(--accent-success)]">
                    {feat.tipVi}
                  </p>
                  {feat.ctaLabel && feat.ctaType && (
                    <button
                      type="button"
                      onClick={() => {
                        if (feat.ctaType === 'lesson') onOpenLesson();
                        else if (feat.ctaType === 'dashboard') onOpenDashboard();
                        else if (feat.ctaType === 'playground') onOpenPlayground();
                        else onRunAction('toggleScratchpad');
                      }}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-primary)]"
                    >
                      {feat.ctaLabel} →
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Khu vực 4 — Mẹo Học Nhanh & Xử lý Sự cố */}
      {filteredTips.length > 0 && (
        <div id="guide-tips" className="space-y-3 scroll-mt-16">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              4. Mẹo Học Nhanh &amp; Xử lý Sự cố
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Quy trình học nhanh bằng bàn phím và cách khắc phục các tình huống
              hay gặp trên trình duyệt.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredTips.map((tip) => (
              <div
                key={tip.id}
                className="space-y-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
              >
                <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                  {tip.titleVi}
                </h4>
                <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                  {tip.descriptionVi}
                </p>
                {tip.comboKeys && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {tip.comboKeys.map((combo, idx) => (
                      <span
                        key={`${tip.id}-c-${idx}`}
                        className="inline-flex items-center gap-1"
                      >
                        {idx > 0 && (
                          <span className="text-[11px] text-[var(--text-muted)]">
                            →
                          </span>
                        )}
                        <kbd className="rounded border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent-colab)]">
                          {formatShortcutLabel(combo, isMac)}
                        </kbd>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
