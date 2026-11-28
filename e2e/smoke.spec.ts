import { expect, test } from '@playwright/test';

test('tải trang chủ và bật COOP/COEP crossOriginIsolated', async ({ page }) => {
  const response = await page.goto('/');
  expect(response).not.toBeNull();

  const headers = response?.headers() ?? {};
  expect(headers['cross-origin-opener-policy']).toBe('same-origin');
  expect(headers['cross-origin-embedder-policy']).toBe('credentialless');

  const isIsolated = await page.evaluate(() => window.crossOriginIsolated);
  expect(isIsolated).toBe(true);

  await expect(page.getByText('PyVN Academy')).toBeVisible();
  await expect(page.getByText('m01-l01-intro-print')).toBeVisible();
});
