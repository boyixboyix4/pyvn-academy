import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';

class MockWorker {
  onmessage: ((event: MessageEvent) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  postMessage = vi.fn();
  terminate = vi.fn();
}

describe('App, Giao diện Google Colab, 4 tầng, Hướng dẫn & Phím tắt', () => {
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

  it('hiển thị đầy đủ giao diện học 4 tầng, Predict Quiz, Parsons (có nút chuyển tự gõ), nút Reset mã gốc và gợi ý 3 nấc', () => {
    render(<App />);

    expect(screen.getByText('PyVN Academy')).toBeInTheDocument();
    expect(screen.getByTestId('lesson-workspace')).toBeInTheDocument();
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

    // Tier 3: Đề bài, 3 nấc gợi ý mở dần và bảng test case công khai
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

  it('hiển thị Trang Tổng quan tiến độ với 10 học phần lõi, nhánh M11, 21+1 huy hiệu dự án và nút xuất .zip', () => {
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

      // Bấm xuất .zip
      fireEvent.click(screen.getByTestId('export-projects-zip-btn'));
      expect(createObjectURLMock).toHaveBeenCalledTimes(1);
      expect(screen.getByTestId('export-zip-notice')).toHaveTextContent(
        'pyvn-academy-du-an.zip',
      );
      vi.runAllTimers();
      expect(revokeObjectURLMock).toHaveBeenCalledTimes(1);

      // Bấm vào huy hiệu dự án P20 -> nhảy thẳng sang bài học P20
      fireEvent.click(screen.getByTestId('project-badge-m10-p20-pokedex-api'));
      expect(screen.getByTestId('lesson-workspace')).toBeInTheDocument();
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
  });

  it('không gọi scrollIntoView làm tụt trang khi mở Mục lục, chuyển học phần, tab bài học, xóa màn hình hay chuyển Playground', () => {
    const scrollIntoViewSpy = vi.spyOn(Element.prototype, 'scrollIntoView');

    render(<App />);

    fireEvent.click(screen.getByTestId('rail-outline-btn'));
    fireEvent.click(screen.getByTestId('module-tab-m02-conditionals'));
    fireEvent.click(screen.getByTestId('tab-parsons'));
    fireEvent.click(screen.getByTestId('tab-challenge'));
    fireEvent.click(screen.getByRole('button', { name: 'Xóa màn hình' }));
    fireEvent.click(screen.getByTestId('nav-playground-btn'));

    expect(scrollIntoViewSpy).not.toHaveBeenCalled();
  });

  it('hỗ trợ chuyển đổi Sáng/Tối, bố cục Notebook ↔ Split IDE, Left Icon Rail (Scratchpad & Focus) và Command Palette Ctrl+K', () => {
    render(<App />);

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

    // Bật / thoát Focus Mode
    fireEvent.click(screen.getByTestId('rail-focus-btn'));
    expect(screen.getByTestId('exit-focus-btn')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('exit-focus-btn'));
    expect(screen.queryByTestId('exit-focus-btn')).not.toBeInTheDocument();

    // Mở Command Palette bằng nút Ctrl+K, tìm m02-l01 và nhấn Enter
    fireEvent.click(screen.getByTestId('command-palette-trigger'));
    const paletteInput = screen.getByTestId('command-palette-input');
    fireEvent.change(paletteInput, { target: { value: 'm02-l01' } });
    fireEvent.keyDown(paletteInput, { key: 'Enter' });

    expect(screen.queryByTestId('command-palette-modal')).not.toBeInTheDocument();
    expect(screen.getByText('m02-l01-if-elif-else')).toBeInTheDocument();
  });

  it('hiển thị trang Hướng dẫn toàn diện, Popup phím tắt nhanh (? / Alt+/) và thực thi tổ hợp phím tắt toàn cục', () => {
    render(<App />);

    // 1. Mở tab Hướng dẫn và lọc theo từ khóa
    fireEvent.click(screen.getByTestId('nav-guide-btn'));
    expect(screen.getByTestId('guide-hub')).toBeInTheDocument();
    expect(
      screen.getByText('1. Bản đồ Giao diện Google Colab (UI Anatomy)'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('2. Bảng Phím Tắt Toàn Tập (100% Shortcuts)'),
    ).toBeInTheDocument();

    const guideSearch = screen.getByTestId('guide-search-input');
    // Gõ '?' trong ô input KHÔNG được mở Popup phím tắt
    fireEvent.keyDown(guideSearch, { key: '?' });
    expect(screen.queryByTestId('shortcuts-modal')).not.toBeInTheDocument();

    fireEvent.change(guideSearch, { target: { value: 'IDBFS' } });
    expect(
      screen.getByText('Phân biệt MEMFS (tạm) và IDBFS (bền vững)'),
    ).toBeInTheDocument();

    // 2. Bấm icon '?' trên Icon Rail -> mở ShortcutsModal, đóng bằng Esc
    fireEvent.click(screen.getByTestId('rail-shortcuts-btn'));
    expect(screen.getByTestId('shortcuts-modal')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('shortcuts-modal')).not.toBeInTheDocument();

    // 3. Nhấn Alt+/ hoặc Shift+? ngoài input -> mở ShortcutsModal -> bấm Mở trang Hướng dẫn đầy đủ
    fireEvent.keyDown(window, { key: '/', altKey: true });
    expect(screen.getByTestId('shortcuts-modal')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('shortcuts-open-full-guide-btn'));
    expect(screen.queryByTestId('shortcuts-modal')).not.toBeInTheDocument();
    expect(screen.getByTestId('guide-hub')).toBeInTheDocument();

    // 4. Test các phím tắt toàn cục: Alt+1/2/3, Alt+T, Alt+\, Alt+O, Alt+P, Alt+F, Alt+→, Ctrl+Shift+Enter
    fireEvent.keyDown(window, { key: '2', altKey: true });
    expect(screen.getByTestId('parsons-panel')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: '3', altKey: true });
    expect(screen.getByTestId('hint-accordion')).toBeInTheDocument();
    expect(screen.getByTestId('workspace-split-mode')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: '1', altKey: true });
    expect(screen.getByTestId('predict-quiz')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 't', altKey: true });
    expect(document.documentElement.dataset.theme).toBe('light');

    fireEvent.keyDown(window, { key: '\\', altKey: true });
    expect(screen.getByTestId('workspace-notebook-mode')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'o', altKey: true });
    expect(screen.getByTestId('outline-drawer')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'p', altKey: true });
    expect(screen.getByTestId('scratchpad-drawer')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'f', altKey: true });
    expect(screen.getByTestId('exit-focus-btn')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'f', altKey: true });
    expect(screen.queryByTestId('exit-focus-btn')).not.toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'ArrowRight', altKey: true });
    expect(screen.getByText('m01-l02-variables-types')).toBeInTheDocument();

    fireEvent.keyDown(window, {
      key: 'Enter',
      ctrlKey: true,
      shiftKey: true,
    });
    expect(screen.getByTestId('test-results-panel')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'g', altKey: true });
    expect(screen.getByTestId('guide-hub')).toBeInTheDocument();
  });
});
