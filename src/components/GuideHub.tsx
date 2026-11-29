import { useMemo, useState } from 'react';
import {
  CORE_SHORTCUTS,
  EDITOR_BUILTIN_SHORTCUTS,
  formatKeyToken,
  formatShortcutLabel,
  getShortcutLabel,
  isMacPlatform,
  type AppActionId,
} from '../config/shortcuts';

export interface GuideHubProps {
  onExecuteAction: (
    actionId: AppActionId,
    origin?: { x: number; y: number },
  ) => void;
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
  actionId: AppActionId;
  coreShortcutId?: AppActionId;
}

interface FeatureGuideItem {
  id: string;
  tag: string;
  titleVi: string;
  summaryVi: string;
  tipVi: string;
  ctaLabel: string;
  actionId: AppActionId;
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
    actionId: 'toggleOutline',
  },
  {
    id: 'rail-files',
    badge: '📁',
    titleVi: 'Quản lý Tệp ảo (MEMFS / IDBFS)',
    locationVi: 'Icon Rail bên trái • Mục thứ 2',
    descriptionVi:
      'Xem, tạo hoặc xóa nhanh các tệp Python phụ trợ (như utils.py, data.json) ngay trong môi trường ảo của bài học.',
    actionId: 'toggleFiles',
  },
  {
    id: 'rail-variables',
    badge: '{x}',
    titleVi: 'Trình theo dõi Biến (sys.settrace)',
    locationVi: 'Icon Rail bên trái • Mục thứ 3',
    descriptionVi:
      'Chạy từng dòng mã và trực quan hóa giá trị biến cục bộ/toàn cục, ngăn xếp lời gọi hàm (Call Stack) và stdout tích lũy.',
    actionId: 'openVariables',
  },
  {
    id: 'rail-scratchpad',
    badge: '</>',
    titleVi: 'Nháp code nhanh (Scratchpad)',
    locationVi: 'Icon Rail bên trái • Mục thứ 4',
    descriptionVi:
      'Ngăn nháp Python độc lập trượt bên phải để thử vài dòng code tự do mà không làm bẩn main.py hay kết quả chấm bài.',
    actionId: 'toggleScratchpad',
  },
  {
    id: 'rail-notes',
    badge: '📝',
    titleVi: 'Sổ ghi chú bài học (Per-lesson Notes)',
    locationVi: 'Icon Rail bên trái • Mục thứ 5',
    descriptionVi:
      'Viết/xem trước Markdown theo từng bài, gắn thẻ #bay-hay-gap / #pythonic / #can-on và lưu lỗi/mẹo 1 chạm.',
    actionId: 'toggleNotes',
  },
  {
    id: 'rail-shortcuts',
    badge: '?',
    titleVi: 'Bảng 7 Phím Tắt Cốt Lõi & Chạy Lệnh',
    locationVi: 'Icon Rail bên trái • Phía dưới',
    descriptionVi:
      'Bật hộp thoại 7 phím tắt cốt lõi kèm nút Click-to-Run ngay trên màn hình hiện tại.',
    actionId: 'toggleShortcutsModal',
    coreShortcutId: 'toggleShortcutsModal',
  },
  {
    id: 'rail-focus',
    badge: '⛶',
    titleVi: 'Chế độ Tập trung (Focus Mode)',
    locationVi: 'Icon Rail bên trái • Góc dưới cùng',
    descriptionVi:
      'Ẩn hoàn toàn Top Bar và Icon Rail, trả 100% không gian màn hình cho bài đang học. Nhấn Esc hoặc Alt+F để thoát.',
    actionId: 'toggleFocus',
    coreShortcutId: 'toggleFocus',
  },
  {
    id: 'top-palette',
    badge: '⌘/Ctrl+K',
    titleVi: 'Command Palette & Giao diện Sáng/Tối',
    locationVi: 'Top Bar góc phải',
    descriptionVi:
      'Tìm và nhảy tới bất kỳ bài nào trong 76 bài chỉ bằng bàn phím, hoặc chuyển đổi Colab Dark ↔ Colab Light.',
    actionId: 'commandPalette',
    coreShortcutId: 'commandPalette',
  },
];

const FEATURE_GUIDES: FeatureGuideItem[] = [
  {
    id: 'feat-run-code',
    tag: 'Thực thi tức thì',
    titleVi: 'Chạy thử mã Python 3.14 trên trình duyệt',
    summaryVi:
      'Biên dịch và chạy trực tiếp tệp main.py trong Worker Pyodide 3.14 không tốn server, hỗ trợ input() tiếng Việt tương tác và nút Dừng tức thì cho vòng lặp vô hạn.',
    tipVi: 'Bấm trực tiếp thẻ này để chuyển về bài học và Chạy thử mã hiện tại.',
    ctaLabel: 'Chạy thử ngay',
    actionId: 'run',
  },
  {
    id: 'feat-grader-vierror',
    tag: 'Chấm tự động & Sửa lỗi',
    titleVi: 'Visual Challenge Canvas, Auto-Hint & Line-by-line Diff',
    summaryVi:
      'Đề bài Tầng 3 hiển thị trực quan bằng Checklist động và Minh họa Vào ➔ Ra. Khi chấm chưa đạt, thẻ Auto-Hint hiện ngay phía trên kèm Diff từng ký tự lệch, ViErrorCard tiếng Việt và tự mở dần Gợi ý mức 1 → 2.',
    tipVi: 'Bấm trực tiếp để chấm bài Tầng 3 của bài đang mở.',
    ctaLabel: 'Chấm bài ngay',
    actionId: 'grade',
  },
  {
    id: 'feat-layouts',
    tag: 'Bố cục thông minh',
    titleVi: 'Chuyển đổi Notebook 1 cột ↔ Split IDE 2 cột',
    summaryVi:
      'Chế độ Notebook cuộn dọc tự nhiên như Google Colab để đọc lý thuyết. Chế độ Split IDE chia 2 cột toàn màn hình kèm thanh kéo giãn để vừa đọc đề/Diff vừa gõ mã.',
    tipVi: 'Bấm để chuyển sang bài học và đổi ngay giữa Notebook ↔ Split IDE.',
    ctaLabel: 'Đổi bố cục ngay',
    actionId: 'toggleLayout',
  },
  {
    id: 'feat-tracer',
    tag: 'Trực quan hóa',
    titleVi: 'Chạy từng dòng & soi biến với sys.settrace',
    summaryVi:
      'Quan sát Python thực thi từng bước một (tối đa 1.000 bước), theo dõi biến cục bộ/toàn cục, Call Stack và stdout tích lũy theo thanh trượt.',
    tipVi: 'Bấm để mở ngay trình trực quan hóa biến trên bài đang học.',
    ctaLabel: 'Mở trình xem biến {x}',
    actionId: 'openVariables',
  },
  {
    id: 'feat-theme-focus',
    tag: 'Không gian học tập',
    titleVi: 'Chuyển Sáng ↔ Tối (Colab Light/Dark) & Focus Mode',
    summaryVi:
      'Hỗ trợ 2 bộ màu tối giản chuẩn Google Colab với hiệu ứng loang sóng View Transitions, kết hợp Focus Mode (Alt+F / Esc) loại bỏ mọi yếu tố gây xao nhãng.',
    tipVi: 'Bấm để đổi ngay giao diện Sáng ↔ Tối ngay tại đây.',
    ctaLabel: 'Đổi Sáng ↔ Tối ngay',
    actionId: 'toggleTheme',
  },
  {
    id: 'feat-sandbox-playground',
    tag: 'Thực nghiệm mở rộng',
    titleVi: 'Scratchpad nháp nhanh & Python Playground tự do',
    summaryVi:
      'Mở Scratchpad bên cạnh bài học để thử vài dòng code mà không làm bẩn main.py, hoặc mở Playground để thử nghiệm input() tiếng Việt, time.sleep() và vòng lặp.',
    tipVi: 'Bấm để mở ngay Python 3.14 Playground tự do.',
    ctaLabel: 'Mở Playground',
    actionId: 'openPlayground',
  },
  {
    id: 'feat-dashboard-zip',
    tag: 'Sao lưu & Xuất mã',
    titleVi: 'Tổng quan tiến độ, Sao lưu Đa lớp & GitHub Secret Gist',
    summaryVi:
      'Theo dõi tiến độ 76 bài & 22 huy hiệu dự án, xuất toàn bộ code thành .zip, sao lưu JSON / tệp cố định trên máy hoặc đồng bộ qua GitHub Secret Gist (Token chỉ lưu cục bộ).',
    tipVi: 'Bấm để mở ngay hộp thoại Sao lưu & Đồng bộ đa lớp.',
    ctaLabel: 'Mở Sao lưu & Đồng bộ',
    actionId: 'openBackupModal',
  },
  {
    id: 'feat-notes-and-timers',
    tag: 'Ghi chú & Kỷ luật',
    titleVi: 'Sổ Ghi Chú 1 Chạm, Nhịp Học Sâu & Khóa chuyển bài Kỷ luật',
    summaryVi:
      'Lưu lỗi trực tiếp từ ViErrorCard với 1 cú bấm. Kết hợp đồng hồ Nhịp Học Sâu (50/10) và Hẹn giờ bài tập có Khóa kỷ luật (chỉ mở khóa chuyển bài khi Pass 100% hoặc hết giờ 00:00).',
    tipVi: 'Bấm để mở Sổ ghi chú bài học hiện tại hoặc xem Tổng quan tiến độ.',
    ctaLabel: 'Mở Sổ ghi chú',
    actionId: 'toggleNotes',
  },
];

const TIPS_AND_TROUBLESHOOTING: TipGuideItem[] = [
  {
    id: 'tip-golden-combo',
    titleVi: '5 phím tắt vàng để học trọn 1 bài không cần nhớ phức tạp',
    descriptionVi:
      'Tìm bài bằng Command Palette → Chạy thử code → Chấm bài tự động → Đổi bố cục Notebook/Split → Bật/thoát Focus Mode toàn màn hình.',
    comboKeys: [
      ['Mod', 'K'],
      ['Mod', 'Enter'],
      ['Mod', 'Shift', 'Enter'],
      ['Alt', '\\'],
      ['Alt', 'F'],
    ],
  },
  {
    id: 'tip-offline',
    titleVi: 'Học ngoại tuyến (Offline) sau khi đệm Pyodide 100%',
    descriptionVi:
      'Khi cụm chỉ báo góc phải hiện "Đệm 100%", Service Worker đã lưu sẵn lõi Pyodide 3.14 (.wasm & python_stdlib.zip) vào bộ nhớ trình duyệt để khởi chạy nhanh kể cả khi mạng yếu.',
  },
  {
    id: 'tip-hard-reload',
    titleVi: 'Khi nào cần tải lại cứng (Ctrl+Shift+R / Ctrl+F5)?',
    descriptionVi:
      'Nếu vừa có bản cập nhật mới mà trình duyệt còn giữ cache cũ, hoặc trạng thái góc phải chưa hiện "COOP/COEP: Đã bật", nhấn Ctrl+Shift+R (macOS: ⌘+Shift+R) để nạp lại phiên bản mới nhất.',
  },
  {
    id: 'tip-infinite-loop',
    titleVi: 'Xử lý khi viết nhầm vòng lặp vô hạn (while True)',
    descriptionVi:
      'Nhấn ngay nút Dừng màu đỏ trên thanh điều khiển trình soạn thảo. Worker sẽ nhận tín hiệu ngắt SIGINT tức thì; nếu kẹt ở mức C/WASM sau 1.5 giây, hệ thống tự tái khởi tạo Worker mới sạch sẽ.',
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
  onExecuteAction,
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
      const shortcutText = item.coreShortcutId
        ? getShortcutLabel(item.coreShortcutId, isMac)
        : '';
      return normalizeVietnamese(
        `${item.titleVi} ${item.locationVi} ${item.descriptionVi} ${shortcutText}`,
      ).includes(normalizedQuery);
    });
  }, [isMac, normalizedQuery]);

  const filteredShortcuts = useMemo(() => {
    if (!normalizedQuery) return CORE_SHORTCUTS;
    return CORE_SHORTCUTS.filter((item) => {
      const keyText = [
        formatShortcutLabel(item.keys, isMac),
        item.altKeys ? formatShortcutLabel(item.altKeys, isMac) : '',
      ].join(' ');
      return normalizeVietnamese(
        `${item.labelVi} ${item.descriptionVi} ${item.scopeVi} ${keyText}`,
      ).includes(normalizedQuery);
    });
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
    filteredShortcuts.length +
    filteredFeatures.length +
    filteredTips.length;

  return (
    <section
      data-testid="guide-hub"
      aria-label="Trung tâm Hướng dẫn và 7 Phím tắt Cốt lõi PyVN Academy"
      className="mx-auto max-w-5xl space-y-8 px-4 py-6 pb-16 sm:px-6"
    >
      {/* Hero & Instant Search */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <span className="inline-flex items-center rounded-full bg-[var(--accent-colab-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--accent-colab)]">
              Hướng dẫn &amp; Bảng lệnh Click-to-Run
            </span>
            <h2 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">
              Làm chủ Không gian học PyVN Academy
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-[var(--text-secondary)] sm:text-sm">
              Tinh gọn chỉ còn <strong>7 phím tắt cốt lõi</strong> (
              {isMac ? 'nhãn macOS ⌘ / ⌥' : 'nhãn Windows / Linux Ctrl / Alt'}) —
              và bạn có thể <strong>bấm trực tiếp</strong> vào bất kỳ thẻ hoặc phím
              tắt nào bên dưới để kích hoạt ngay không cần nhớ phím.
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
              onClick={onOpenDashboard}
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-colab)]"
            >
              Tổng quan tiến độ
            </button>
            <button
              type="button"
              onClick={() => onExecuteAction('toggleShortcutsModal')}
              className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition hover:border-[var(--accent-colab)]"
            >
              Popup phím tắt ({getShortcutLabel('toggleShortcutsModal', isMac)})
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
              placeholder="Tìm nhanh tính năng hoặc phím tắt (vd: chạy thử, sáng/tối, notebook, scratchpad)..."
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
              2. 7 Phím tắt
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

      {/* Khu vực 1 — Bản đồ Giao diện Click-to-Run */}
      {filteredAnatomy.length > 0 && (
        <div id="guide-anatomy" className="space-y-3 scroll-mt-16">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              1. Bản đồ Giao diện Google Colab (Bấm để mở ngay)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Nhấn trực tiếp vào bất kỳ thẻ nào bên dưới để mở công cụ tương ứng.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredAnatomy.map((item) => {
              const shortcutLabel = item.coreShortcutId
                ? getShortcutLabel(item.coreShortcutId, isMac)
                : '';

              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`guide-anatomy-${item.id}`}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    onExecuteAction(item.actionId, {
                      x: e.clientX || rect.left + rect.width / 2,
                      y: e.clientY || rect.top + rect.height / 2,
                    });
                  }}
                  className="group flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left transition hover:border-[var(--accent-colab)] hover:bg-[var(--accent-colab-soft)]/25 focus:border-[var(--accent-colab)] focus:outline-none"
                >
                  <div className="flex w-full items-start gap-3">
                    <span className="inline-flex h-9 min-w-[36px] shrink-0 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-1.5 font-mono text-xs font-bold text-[var(--accent-colab)]">
                      {item.badge}
                    </span>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <h4 className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-colab)]">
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
                  <div className="flex w-full justify-end">
                    <span className="text-[11px] font-semibold text-[var(--accent-colab)] opacity-80 transition group-hover:opacity-100">
                      Bấm để mở ngay ↗
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Khu vực 2 — Bảng 7 Phím Tắt Cốt Lõi (Click-to-Run) */}
      {filteredShortcuts.length > 0 && (
        <div id="guide-shortcuts" className="space-y-4 scroll-mt-16">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              2. 7 Phím Tắt Toàn Cục Cốt Lõi (Click-to-Run)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Đã loại bỏ toàn bộ phím tắt rườm rà. Bấm trực tiếp vào từng ô để kích
              hoạt ngay lập tức.
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="grid gap-2.5 sm:grid-cols-2">
              {filteredShortcuts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`guide-shortcut-run-${item.actionId}`}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    onExecuteAction(item.actionId, {
                      x: e.clientX || rect.left + rect.width / 2,
                      y: e.clientY || rect.top + rect.height / 2,
                    });
                  }}
                  className="group flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-left transition hover:border-[var(--accent-colab)] hover:bg-[var(--accent-colab-soft)]/30 focus:border-[var(--accent-colab)] focus:outline-none"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-colab)]">
                        {item.labelVi}
                      </span>
                      <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                        {item.scopeVi}
                      </span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
                      {item.descriptionVi}
                    </p>
                    <p className="text-[10px] font-semibold text-[var(--accent-colab)] opacity-80 transition group-hover:opacity-100">
                      Bấm để chạy ↗
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col items-end gap-1">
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
                  </div>
                </button>
              ))}
            </div>

            <div className="rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-[11px] text-[var(--text-secondary)]">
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
        </div>
      )}

      {/* Khu vực 3 — Cẩm nang Tính năng Click-to-Run */}
      {filteredFeatures.length > 0 && (
        <div id="guide-features" className="space-y-3 scroll-mt-16">
          <div>
            <h3 className="text-base font-bold text-[var(--text-primary)]">
              3. Cẩm nang Tính năng (Bấm thẻ để thực hành ngay)
            </h3>
            <p className="text-xs text-[var(--text-secondary)]">
              Mọi thẻ tính năng đều gắn lệnh thật: nhấn vào để mở hoặc chạy ngay
              trên không gian học.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredFeatures.map((feat) => (
              <button
                key={feat.id}
                type="button"
                data-testid={`guide-feature-${feat.id}`}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const origin = {
                    x: e.clientX || rect.left + rect.width / 2,
                    y: e.clientY || rect.top + rect.height / 2,
                  };
                  if (feat.actionId === 'openPlayground') {
                    onOpenPlayground();
                  } else {
                    onExecuteAction(feat.actionId, origin);
                  }
                }}
                className="group flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-left transition hover:border-[var(--accent-colab)] hover:bg-[var(--accent-colab-soft)]/25 focus:border-[var(--accent-colab)] focus:outline-none"
              >
                <div className="space-y-2">
                  <span className="inline-block rounded bg-[var(--accent-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-primary)]">
                    {feat.tag}
                  </span>
                  <h4 className="text-sm font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-colab)]">
                    {feat.titleVi}
                  </h4>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {feat.summaryVi}
                  </p>
                </div>

                <div className="flex w-full items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5">
                  <span className="text-[11px] leading-relaxed text-[var(--accent-success)]">
                    {feat.tipVi}
                  </span>
                  <span className="shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-colab)] transition group-hover:border-[var(--accent-colab)]">
                    {feat.ctaLabel} ↗
                  </span>
                </div>
              </button>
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
              Quy trình học nhanh bằng 7 phím tắt cốt lõi và cách xử lý tình huống
              trên trình duyệt.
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
