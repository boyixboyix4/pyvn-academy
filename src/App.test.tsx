import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

class MockWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  postMessage = vi.fn();
  terminate = vi.fn();
}

describe('App, Giao diện Google Colab, Code-Splitting, Sao lưu Đa lớp & Phím tắt', () => {
  const originalWorker = globalThis.Worker;

  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset.theme = 'dark';
    vi.stubGlobal('Worker', MockWorker);
  });

  afterEach(() => {
    cleanup();
    vi.stubGlobal('Worker', originalWorker);
    vi.restoreAllMocks();
  });

  it('hiển thị đầy đủ giao diện học 4 tầng, Predict Quiz, Parsons (có nút chuyển tự gõ), nút Reset mã gốc và gợi ý 3 nấc', async () => {
    render(<App />);

    expect(screen.getByText('PyVN Academy')).toBeInTheDocument();
    expect(await screen.findByTestId('lesson-workspace')).toBeInTheDocument();
    expect(screen.getByTestId('predict-quiz')).toBeInTheDocument();
    expect(screen.getByTestId('code-editor')).toBeInTheDocument();
    expect(screen.getByTestId('file-explorer')).toBeInTheDocument();
    expect(screen.getByTestId('reset-code-btn')).toBeInTheDocument();
    expect(screen.getByTestId('grade-button')).toBeInTheDocument();
    expect(screen.getByTestId('trace-button')).toBeInTheDocument();

    // Tier 1: Predict Quiz -> chọn đáp án đúng (index 1) và kiểm tra
    fireEvent.click(screen.getByTestId('predict-option-1'));
    fireEvent.click(screen.getByTestId('predict-check-btn'));
    expect(screen.getByTestId('predict-feedback')).toHaveTextContent(
      'Chính xác',
    );

    // Tier 2: Chuyển sang Parsons và kiểm tra nút "Chuyển sang tự gõ mã"
    fireEvent.click(screen.getByTestId('tab-parsons'));
    expect(screen.getByTestId('parsons-panel')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('switch-to-free-code-btn'));

    // Tier 3: Mặc định chế độ Từng bước (freeCodeCamp) cho M1, sau đó chuyển sang Làm trọn bài để kiểm tra gợi ý & test case
    expect(screen.getByTestId('guided-steps-panel')).toBeInTheDocument();
    expect(screen.getByTestId('guided-check-step-btn')).toBeInTheDocument();
    expect(screen.getByTestId('guided-hint-btn')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('challenge-mode-full-btn'));

    expect(screen.getByTestId('hint-accordion')).toBeInTheDocument();
    expect(screen.getByTestId('test-results-panel')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('unlock-hint-btn'));
    expect(screen.getByTestId('hint-level-1')).toBeInTheDocument();

    // Nút Khôi phục mã gốc hoạt động và hiển thị thông báo
    fireEvent.click(screen.getByTestId('reset-code-btn'));
    expect(screen.getByTestId('reset-code-toast')).toBeInTheDocument();

    // Chuyển sang Playground tự do
    fireEvent.click(screen.getByTestId('nav-playground-btn'));
    expect(screen.getByLabelText('Python 3.14 Playground')).toBeInTheDocument();
    expect(screen.getByTestId('playground-reset-btn')).toBeInTheDocument();
  });

  it('hiển thị Trang Tổng quan tiến độ với 10 học phần lõi, nhánh M11, 21+1 huy hiệu dự án và nút xuất .zip', async () => {
    const createObjectURLMock = vi.fn(() => 'blob:mock-zip');
    const revokeObjectURLMock = vi.fn();
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    Object.defineProperty(URL, 'createObjectURL', {
      writable: true,
      configurable: true,
      value: createObjectURLMock,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      writable: true,
      configurable: true,
      value: revokeObjectURLMock,
    });

    vi.useFakeTimers();
    try {
      render(<App />);

      fireEvent.click(screen.getByTestId('nav-dashboard-btn'));
      expect(screen.getByTestId('progress-dashboard')).toBeInTheDocument();
      expect(screen.getByTestId('core-completion-percent')).toHaveTextContent('0%');
      expect(screen.getByTestId('core-badges-count')).toHaveTextContent('0/21');

      // Xác minh hiển thị đủ M1..M10 + M11
      expect(screen.getByTestId('dashboard-module-m01-basics')).toBeInTheDocument();
      expect(screen.getByTestId('dashboard-module-m10-async-api')).toBeInTheDocument();
      expect(screen.getByTestId('dashboard-module-m11-gui-track')).toBeInTheDocument();

      // Xác minh đủ 22 huy hiệu dự án (21 lõi + P22 mở rộng)
      const badgeGrid = screen.getByTestId('project-badges-grid');
      expect(badgeGrid.querySelectorAll('button').length).toBe(22);

      // Bấm xuất .zip (dùng real timers để dynamic import loadAllModulesForExport + revokeObjectURL hoàn tất)
      vi.useRealTimers();
      fireEvent.click(screen.getByTestId('export-projects-zip-btn'));
      expect(
        await screen.findByTestId('export-zip-notice', {}, { timeout: 4000 }),
      ).toHaveTextContent('pyvn-academy-du-an.zip');
      expect(createObjectURLMock).toHaveBeenCalledTimes(1);
      await vi.waitFor(
        () => expect(revokeObjectURLMock).toHaveBeenCalledTimes(1),
        { timeout: 2000 },
      );

      // Bấm vào huy hiệu dự án P20 -> nhảy thẳng sang bài học P20 (lazy load M10)
      fireEvent.click(screen.getByTestId('project-badge-m10-p20-pokedex-api'));
      expect(await screen.findByTestId('lesson-workspace')).toBeInTheDocument();
      expect(screen.getByText('m10-p20-pokedex-api')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
      Object.defineProperty(URL, 'createObjectURL', {
        writable: true,
        configurable: true,
        value: originalCreate,
      });
      Object.defineProperty(URL, 'revokeObjectURL', {
        writable: true,
        configurable: true,
        value: originalRevoke,
      });
    }
  }, 15000);

  it('không gọi scrollIntoView làm tụt trang khi mở Mục lục, chuyển học phần, tab bài học, xóa màn hình hay chuyển Playground', async () => {
    const scrollIntoViewSpy = vi.spyOn(Element.prototype, 'scrollIntoView');

    render(<App />);
    await screen.findByTestId('lesson-workspace');

    fireEvent.click(screen.getByTestId('rail-outline-btn'));
    fireEvent.click(screen.getByTestId('module-tab-m02-conditionals'));
    await screen.findByText('m02-l01-if-elif-else');
    fireEvent.click(screen.getByTestId('tab-parsons'));
    fireEvent.click(screen.getByTestId('tab-challenge'));
    fireEvent.click(screen.getByRole('button', { name: 'Xóa màn hình' }));
    fireEvent.click(screen.getByTestId('nav-playground-btn'));

    expect(scrollIntoViewSpy).not.toHaveBeenCalled();
  });

  it('hỗ trợ chuyển đổi Sáng/Tối, bố cục Notebook ↔ Split IDE, Left Icon Rail (Scratchpad & Focus) và Command Palette Ctrl+K', async () => {
    render(<App />);
    await screen.findByTestId('lesson-workspace');

    // Mặc định Dark + Notebook
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(screen.getByTestId('workspace-notebook-mode')).toBeInTheDocument();

    // Đổi sang Light Mode và lưu localStorage
    fireEvent.click(screen.getByTestId('theme-toggle-btn'));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.getItem('pyvn-academy-theme')).toBe('light');

    // Chuyển bố cục Notebook -> Split IDE
    fireEvent.click(screen.getByTestId('layout-toggle-btn'));
    expect(screen.getByTestId('workspace-split-mode')).toBeInTheDocument();

    // Mở Scratchpad từ Left Icon Rail
    fireEvent.click(screen.getByTestId('rail-scratchpad-btn'));
    expect(screen.getByTestId('scratchpad-drawer')).toBeInTheDocument();

    // Bật / thoát Focus Mode bằng Alt+F và Esc
    fireEvent.click(screen.getByTestId('rail-focus-btn'));
    expect(screen.getByTestId('exit-focus-btn')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('exit-focus-btn')).not.toBeInTheDocument();

    // Mở Command Palette bằng nút Ctrl+K, tìm m02-l01 và nhấn Enter
    fireEvent.click(screen.getByTestId('command-palette-trigger'));
    const paletteInput = screen.getByTestId('command-palette-input');
    fireEvent.change(paletteInput, { target: { value: 'm02-l01' } });
    fireEvent.keyDown(paletteInput, { key: 'Enter' });

    expect(screen.queryByTestId('command-palette-modal')).not.toBeInTheDocument();
    expect(await screen.findByText('m02-l01-if-elif-else')).toBeInTheDocument();
  });

  it('hiển thị trang Hướng dẫn Click-to-Run, Popup 7 phím cốt lõi, Sao lưu Đa lớp và chặn phím thừa', async () => {
    render(<App />);
    await screen.findByTestId('lesson-workspace');

    // 1. Top Bar không còn nút Hướng dẫn & chấm tròn COOP/COEP hiện chi tiết khi hover
    expect(screen.queryByTestId('nav-guide-btn')).not.toBeInTheDocument();
    fireEvent.mouseEnter(screen.getByTestId('colab-status-pill'));
    expect(screen.getByTestId('colab-status-popover')).toBeInTheDocument();
    expect(screen.getByTestId('isolation-badge')).toBeInTheDocument();
    fireEvent.mouseLeave(screen.getByTestId('colab-status-pill'));

    // Mở trang Hướng dẫn qua nút ? ở dải Icon Rail -> "Mở trang Hướng dẫn đầy đủ"
    fireEvent.click(screen.getByTestId('rail-shortcuts-btn'));
    expect(screen.getByTestId('shortcuts-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('shortcuts-open-full-guide-btn'));
    expect(screen.getByTestId('guide-hub')).toBeInTheDocument();

    const guideSearch = screen.getByTestId('guide-search-input');
    fireEvent.keyDown(guideSearch, { key: '?' });
    expect(screen.queryByTestId('shortcuts-modal')).not.toBeInTheDocument();

    fireEvent.change(guideSearch, { target: { value: 'Scratchpad' } });
    expect(
      screen.getByTestId('guide-anatomy-rail-scratchpad'),
    ).toBeInTheDocument();

    fireEvent.change(guideSearch, { target: { value: '' } });
    expect(
      screen.getByTestId('guide-shortcut-run-toggleLayout'),
    ).toBeInTheDocument();
    // Bấm Click-to-Run chuyển Notebook <-> Split IDE ngay từ trang Hướng dẫn -> tự về Học bài & đổi bố cục
    fireEvent.click(screen.getByTestId('guide-shortcut-run-toggleLayout'));
    expect(await screen.findByTestId('workspace-split-mode')).toBeInTheDocument();

    // 2. Mở & đóng BackupSyncModal bằng nút TopBar và kiểm tra 3 tab
    fireEvent.click(screen.getByTestId('topbar-backup-btn'));
    expect(screen.getByTestId('backup-sync-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('backup-tab-local'));
    expect(screen.getByTestId('backup-milestone-toggle')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('backup-tab-gist'));
    expect(screen.getByTestId('backup-pat-input')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('backup-sync-modal')).not.toBeInTheDocument();

    // 3. Mở Popup phím tắt bằng Alt+/ -> xác nhận đúng 7 phím & Click-to-Run Đổi Sáng/Tối
    fireEvent.keyDown(window, { key: '/', altKey: true });
    expect(screen.getByTestId('shortcuts-modal')).toBeInTheDocument();
    expect(screen.getByTestId('shortcut-run-toggleTheme')).toBeInTheDocument();
    expect(screen.getByTestId('shortcut-run-toggleFocus')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('shortcut-run-toggleTheme'));
    expect(screen.queryByTestId('shortcuts-modal')).not.toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('light');

    // Mở lại bằng ? và Click-to-Run Focus Mode -> thoát bằng Esc
    fireEvent.keyDown(window, { key: '?' });
    expect(screen.getByTestId('shortcuts-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('shortcut-run-toggleFocus'));
    expect(screen.getByTestId('exit-focus-btn')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('exit-focus-btn')).not.toBeInTheDocument();

    // 4. Kiểm tra Sổ ghi chú, Bộ đôi đồng hồ, thanh kéo dọc và hộp thoại xác nhận Làm lại từ đầu
    expect(screen.getByTestId('focus-timer-pill')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('rail-notes-btn'));
    expect(await screen.findByTestId('lesson-notes-drawer')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('notes-insert-template-btn'));
    fireEvent.click(screen.getByTestId('notes-tag-pythonic'));
    fireEvent.click(screen.getByRole('button', { name: 'Đóng sổ ghi chú' }));

    fireEvent.click(screen.getByTestId('nav-dashboard-btn'));
    expect(screen.getByTestId('dashboard-time-stats-card')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('dashboard-tab-notes'));
    expect(screen.getByTestId('notes-hub')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('nav-lesson-btn'));
    expect(await screen.findByTestId('exercise-timebox')).toBeInTheDocument();
    expect(screen.getByTestId('editor-terminal-divider')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('lesson-reset-progress-btn'));
    expect(screen.getByTestId('reset-progress-confirm-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('confirm-reset-progress-btn'));
    expect(
      screen.queryByTestId('reset-progress-confirm-modal'),
    ).not.toBeInTheDocument();

    // 5. Xác minh các phím thừa ĐÃ XÓA (Alt+1/2/3, Alt+O, Alt+R, Alt+←/→, Alt+N) KHÔNG còn kích hoạt
    fireEvent.keyDown(window, { key: '2', altKey: true });
    expect(screen.queryByTestId('parsons-panel')).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'o', altKey: true });
    expect(screen.queryByTestId('outline-drawer')).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'n', altKey: true });
    expect(screen.queryByTestId('lesson-notes-drawer')).not.toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowRight', altKey: true });
    expect(screen.getByText('m01-l01-intro-print')).toBeInTheDocument();

    // 6. Các phím cốt lõi còn lại: Alt+\ đổi lại Notebook, Alt+T đổi Dark
    fireEvent.keyDown(window, { key: '\\', altKey: true });
    expect(screen.getByTestId('workspace-notebook-mode')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 't', altKey: true });
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('hiển thị banner lỗi Web Worker chi tiết kèm nút Thử khởi động lại Python khi worker lỗi', async () => {
    const createdWorkers: Array<{ onerror: ((event: ErrorEvent) => void) | null }> = [];
    const OriginalWorker = window.Worker;
    window.Worker = class SpyWorker extends (OriginalWorker as unknown as {
      new (url: string | URL, opts?: WorkerOptions): Worker;
    }) {
      constructor(url: string | URL, opts?: WorkerOptions) {
        super(url, opts);
        createdWorkers.push(this as unknown as { onerror: ((event: ErrorEvent) => void) | null });
      }
    } as unknown as typeof Worker;

    try {
      render(<App />);
      await screen.findByTestId('lesson-workspace');

      expect(createdWorkers.length).toBeGreaterThanOrEqual(1);
      act(() => {
        createdWorkers[0]?.onerror?.({ message: 'Failed to load ES module worker' } as ErrorEvent);
      });

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 900));
      });

      expect(createdWorkers.length).toBeGreaterThanOrEqual(2);
      act(() => {
        createdWorkers[createdWorkers.length - 1]?.onerror?.({
          message: 'Failed to load ES module worker',
        } as ErrorEvent);
      });

      const banner = await screen.findByTestId('worker-error-banner');
      expect(banner).toBeInTheDocument();
      expect(banner.textContent).toContain('Failed to load ES module worker');

      const restartBtn = screen.getByTestId('restart-python-btn');
      expect(restartBtn).toBeInTheDocument();

      const countBeforeRestart = createdWorkers.length;
      fireEvent.click(restartBtn);
      expect(createdWorkers.length).toBeGreaterThan(countBeforeRestart);
      expect(screen.queryByTestId('worker-error-banner')).not.toBeInTheDocument();
    } finally {
      window.Worker = OriginalWorker;
    }
  });

  it('hiển thị VisualChallengeCanvas không rò rỉ Markdown thô và chỉ khóa chuyển bài khi ở tab 3. Thực hành', async () => {
    render(<App />);
    await screen.findByTestId('lesson-workspace');

    // Ở Tầng 1 (Lý thuyết): nạp ví dụ mẫu & bật thử hẹn giờ vẫn KHÔNG khóa chuyển bài
    const tryButtons = screen.getAllByRole('button', {
      name: 'Nạp vào trình soạn thảo',
    });
    if (tryButtons[0]) {
      fireEvent.click(tryButtons[0]);
    }
    expect(screen.getByTestId('tab-concept')).toHaveAttribute(
      'aria-selected',
      'true',
    );
    fireEvent.click(screen.getByTestId('exercise-timer-toggle-btn'));
    expect(screen.queryByText(/Đang khóa chuyển bài/)).not.toBeInTheDocument();

    // Điều hướng Top Bar vẫn mở tự do khi đang ở Lý thuyết
    fireEvent.click(screen.getByTestId('nav-dashboard-btn'));
    expect(screen.getByTestId('progress-dashboard')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('nav-lesson-btn'));
    await screen.findByTestId('lesson-workspace');

    // Chuyển sang Tầng 3 và chuyển sang chế độ Làm trọn bài để kiểm tra VisualChallengeCanvas phẳng 5 mục
    fireEvent.click(screen.getByTestId('tab-challenge'));
    fireEvent.click(screen.getByTestId('challenge-mode-full-btn'));
    const canvas = screen.getByTestId('visual-challenge-canvas');
    expect(canvas).toBeInTheDocument();
    expect(screen.getByTestId('challenge-description')).toBeInTheDocument();
    expect(screen.getByTestId('challenge-io')).toBeInTheDocument();
    expect(screen.getByTestId('challenge-samples')).toBeInTheDocument();
    expect(canvas.textContent).toContain('Mô tả bài toán');
    expect(canvas.textContent).toContain('Đầu vào (Input)');
    expect(canvas.textContent).toContain('Đầu ra (Output)');
    expect(canvas.textContent).toContain('Sample Test Case');
    expect(canvas.textContent).toContain('Giải thích:');
    expect(canvas.textContent).not.toContain('Danh sách yêu cầu cần đạt');
    expect(canvas.textContent).not.toContain('Minh họa Vào');
    expect(canvas.textContent).not.toContain('Bạn nhập (stdin)');
    expect(canvas.textContent).not.toContain('stdout mong đợi');
    expect(canvas.textContent).not.toContain('**');
    expect(canvas.textContent).not.toContain('`');
    expect(canvas.textContent).not.toContain('###');
    expect(canvas.textContent).not.toContain('$');

    // Chuyển bài bình thường vẫn được trước khi bật đồng hồ
    expect(screen.getByTestId('exercise-timer-strict-toggle')).toBeChecked();

    // Bấm Bắt đầu đồng hồ -> kích hoạt Khóa chuyển bài Kỷ luật
    fireEvent.click(screen.getByTestId('exercise-timer-toggle-btn'));
    expect(screen.getByText(/Đang khóa chuyển bài/)).toBeInTheDocument();

    // Thử bấm nút Bài tiếp theo -> bị chặn và hiện nav-lock-toast
    fireEvent.click(screen.getByTestId('topbar-next-lesson-btn'));
    expect(screen.getByTestId('nav-lock-toast')).toHaveTextContent(
      'Đang khóa chuyển bài! Hãy sửa đúng 100% hoặc chờ hết giờ',
    );
    expect(screen.getByText('m01-l01-intro-print')).toBeInTheDocument();

    // Thử bấm chuyển sang Tổng quan tiến độ -> vẫn bị chặn
    fireEvent.click(screen.getByTestId('nav-dashboard-btn'));
    expect(screen.queryByTestId('progress-dashboard')).not.toBeInTheDocument();
  });

  it('mở chế độ Bài toán Tiến hóa với 3 chuỗi kinh điển, tài liệu phẳng KaTeX và không rò rỉ nhãn thừa', async () => {
    render(<App />);
    await screen.findByTestId('lesson-workspace');

    fireEvent.click(screen.getByTestId('nav-evolution-btn'));
    const evoWorkspace = await screen.findByTestId('evolution-workspace');
    expect(evoWorkspace).toBeInTheDocument();
    expect(screen.getByTestId('evo-chain-tab-evo-range-sum')).toBeInTheDocument();
    expect(screen.getByTestId('evo-chain-tab-evo-two-sum')).toBeInTheDocument();
    expect(screen.getByTestId('evo-chain-tab-evo-primes')).toBeInTheDocument();

    const doc = screen.getByTestId('evolution-problem-doc');
    expect(doc.textContent).toContain('Mô tả bài toán');
    expect(doc.textContent).toContain('Đầu vào (Input)');
    expect(doc.textContent).toContain('Đầu ra (Output)');
    expect(doc.textContent).toContain('Ràng buộc (Constraints)');
    expect(doc.textContent).toContain('Sample Test Case');
    expect(doc.textContent).not.toContain('STDIN');
    expect(doc.textContent).not.toContain('STDOUT MONG ĐỢI');
    expect(doc.textContent).not.toContain('$');

    // Chuyển sang Cấp 2 -> hiển thị "Vì sao cách cũ thất bại?" và giữ nguyên code Cấp 1 trong Editor
    fireEvent.click(screen.getByTestId('evo-level-tab-2'));
    expect(screen.getByTestId('evolution-why-old-failed')).toBeInTheDocument();
    expect(screen.getByTestId('evolution-runtime-badge')).toBeInTheDocument();
  });
});
