import path from 'node:path';
import { expect, test } from '@playwright/test';
import { startOfflineServer } from '../scripts/offline-server.mjs';

if (!process.env.CI) {
  test.use({ channel: 'chrome' });
}

test.describe('100% Offline-First PWA & Pyodide WASM Verification', () => {
  let serverHandle: Awaited<ReturnType<typeof startOfflineServer>> | null = null;

  test.beforeAll(async () => {
    serverHandle = await startOfflineServer({
      distDir: path.resolve(process.cwd(), 'dist'),
      host: '127.0.0.1',
      port: 0,
      open: false,
    });
  });

  test.afterAll(async () => {
    if (serverHandle) {
      await new Promise<void>((resolve) =>
        serverHandle?.server.close(() => resolve()),
      );
      serverHandle = null;
    }
  });

  test('bật setOffline(true) hoàn toàn -> reload -> mở M1/M6/M11/Tiến hóa & chạy/chấm Python vẫn giữ COOP/COEP: Đã bật', async ({
    page,
    context,
  }) => {
    test.setTimeout(120_000);
    if (!serverHandle) {
      throw new Error('Offline server chưa khởi động.');
    }

    const pageErrors: string[] = [];
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto(serverHandle.url, { waitUntil: 'domcontentloaded' });

    // 1. Chờ Service Worker kiểm soát & crossOriginIsolated === true
    await page.waitForFunction(
      () =>
        Boolean(navigator.serviceWorker?.controller) &&
        window.crossOriginIsolated === true,
      null,
      { timeout: 30_000 },
    );

    // 2. Mở popover trạng thái và chờ Gói học Offline đạt Sẵn sàng 100%
    await page.getByTestId('colab-status-pill').click();
    await expect(page.getByTestId('isolation-badge')).toHaveText(
      'COOP/COEP: Đã bật',
    );
    await expect(page.getByTestId('offline-pack-status')).toContainText(
      'Sẵn sàng 100%',
      { timeout: 90_000 },
    );

    // Đảm bảo Pyodide cũng đã sẵn sàng trên lần tải đầu trước khi cắt mạng
    await expect(page.getByTestId('run-button')).toBeEnabled({
      timeout: 60_000,
    });

    // 3. Ngắt mạng hoàn toàn (cả localhost lẫn Pyodide CDN)
    await context.setOffline(true);

    // 4. Tải lại trang trong trạng thái Offline hoàn toàn
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="lesson-workspace"]', {
      timeout: 20_000,
    });

    const isolatedAfterReload = await page.evaluate(
      () => window.crossOriginIsolated === true,
    );
    expect(isolatedAfterReload).toBe(true);
    await expect(page.getByTestId('colab-status-pill')).toContainText('Offline');

    // 5. Chuyển sang M6 (học phần CHƯA từng mở trước khi mất mạng)
    await page.getByTestId('rail-outline-btn').click();
    await page.getByTestId('module-tab-m06-functions-debugging').click();
    await expect(page.getByTestId('lesson-workspace')).toContainText('m06-l01-');

    // 6. Chuyển sang M11 ngay trong Mục lục đang mở (học phần CHƯA từng mở trước khi mất mạng), rồi đóng Mục lục
    await page.getByTestId('module-tab-m11-gui-track').click();
    await expect(page.getByTestId('lesson-workspace')).toContainText('m11-l01-');
    await page.getByRole('button', { name: 'Đóng mục lục' }).click();

    // 7. Chuyển sang Tiến hóa + xác minh KaTeX hiển thị offline
    await page.getByTestId('nav-evolution-btn').click();
    await expect(page.getByTestId('evolution-workspace')).toBeVisible();
    await expect(
      page.locator('[data-testid="evolution-problem-doc"] .katex').first(),
    ).toBeVisible();

    // 8. Quay lại Học bài -> M1 -> chạy & chấm thử Python hoàn toàn Offline
    await page.getByTestId('nav-lesson-btn').click();
    await page.getByTestId('rail-outline-btn').click();
    await page.getByTestId('module-tab-m01-basics').click();
    await page.getByRole('button', { name: 'Đóng mục lục' }).click();
    await page.getByTestId('tab-challenge').click();
    await page.getByTestId('challenge-mode-full-btn').click();

    await expect(page.getByTestId('run-button')).toBeEnabled({
      timeout: 60_000,
    });
    await page.getByTestId('run-button').click();
    await expect(page.getByTestId('terminal-output')).not.toBeEmpty({
      timeout: 20_000,
    });

    await page.getByTestId('grade-button').click();
    await expect(page.getByTestId('test-results-panel')).toBeVisible({
      timeout: 20_000,
    });

    // 9. Bật mạng lại -> nhãn Offline biến mất
    await context.setOffline(false);
    await expect(page.getByTestId('colab-status-pill')).not.toContainText(
      'Offline',
      { timeout: 10_000 },
    );

    expect(pageErrors).toEqual([]);
  });
});
