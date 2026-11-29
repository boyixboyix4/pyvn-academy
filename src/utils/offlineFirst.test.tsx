import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildOfflineManifestPayload,
  shouldPrecacheRelativePath,
} from '../../scripts/offline-manifest-helper.mjs';
import {
  detectBasePath,
  resolveDistFile,
  startOfflineServer,
} from '../../scripts/offline-server.mjs';
import { App } from '../App';
import {
  isOfflinePackReady,
  registerPyodideServiceWorker,
  type SwPrecacheState,
} from './serviceWorker';

function httpRequest(
  url: string,
): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }> {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('end', () => {
        resolve({
          status: res.statusCode ?? 0,
          headers: res.headers,
          body: Buffer.concat(chunks).toString('utf8'),
        });
      });
    });
    req.on('error', reject);
  });
}

describe('Offline-First Manifest, Launcher Server & UI Status', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('sinh offline-manifest.json bao gồm đầy đủ M1..M11, Tiến hóa, Worker & font .woff2 nhưng bỏ qua .ttf/.woff/sw.js', () => {
    const sampleFiles = [
      'index.html',
      'manifest.webmanifest',
      'sw.js',
      '_headers',
      'robots.txt',
      'offline-manifest.json',
      'icons/favicon.svg',
      'icons/icon-192.png',
      'icons/icon-512.png',
      'assets/index-abc.js',
      'assets/index-abc.css',
      'assets/m01-basics-111.js',
      'assets/m06-functions-debugging-666.js',
      'assets/m11-gui-track-999.js',
      'assets/EvolutionWorkspace-222.js',
      'assets/evolution-content-333.js',
      'assets/pyodide.worker-444.js',
      'assets/katex-555.js',
      'assets/be-vietnam-pro-vietnamese-400.woff2',
      'assets/KaTeX_Main-Regular.woff2',
      'assets/KaTeX_Main-Regular.woff',
      'assets/KaTeX_Main-Regular.ttf',
      'assets/chunk.js.map',
    ];

    expect(shouldPrecacheRelativePath('assets/m06-functions-debugging-666.js')).toBe(
      true,
    );
    expect(shouldPrecacheRelativePath('assets/KaTeX_Main-Regular.ttf')).toBe(false);
    expect(shouldPrecacheRelativePath('sw.js')).toBe(false);

    const payload = buildOfflineManifestPayload(sampleFiles, '2026-11-29T00:00:00.000Z');
    expect(payload.version).toMatch(/^[a-f0-9]{12}$/);
    expect(payload.urls[0]).toBe('./');
    expect(payload.urls[1]).toBe('./index.html');
    expect(payload.urls).toContain('./manifest.webmanifest');
    expect(payload.urls).toContain('./assets/m01-basics-111.js');
    expect(payload.urls).toContain('./assets/m06-functions-debugging-666.js');
    expect(payload.urls).toContain('./assets/m11-gui-track-999.js');
    expect(payload.urls).toContain('./assets/EvolutionWorkspace-222.js');
    expect(payload.urls).toContain('./assets/pyodide.worker-444.js');
    expect(payload.urls).toContain('./assets/be-vietnam-pro-vietnamese-400.woff2');
    expect(payload.urls).toContain('./assets/KaTeX_Main-Regular.woff2');
    expect(payload.urls).not.toContain('./assets/KaTeX_Main-Regular.ttf');
    expect(payload.urls).not.toContain('./assets/KaTeX_Main-Regular.woff');
    expect(payload.urls).not.toContain('./sw.js');
    expect(payload.urls).not.toContain('./_headers');
  });

  it('máy chủ offline cục bộ tự nhận diện subpath, gắn đủ COOP/COEP/CORP, đúng MIME và chặn path traversal', async () => {
    const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pyvn-offline-test-'));
    try {
      fs.mkdirSync(path.join(tempDir, 'assets'), { recursive: true });
      fs.writeFileSync(
        path.join(tempDir, 'index.html'),
        '<!doctype html><script type="module" src="/pyvn-academy/assets/app.js"></script>',
        'utf8',
      );
      fs.writeFileSync(
        path.join(tempDir, 'assets', 'app.js'),
        'console.log("ok");',
        'utf8',
      );
      fs.writeFileSync(
        path.join(tempDir, 'assets', 'font.woff2'),
        'wOF2mock',
        'utf8',
      );

      expect(detectBasePath(tempDir)).toBe('/pyvn-academy/');

      const started = await startOfflineServer({
        distDir: tempDir,
        host: '127.0.0.1',
        port: 0,
        open: false,
      });

      try {
        const baseHttp = `http://127.0.0.1:${started.port}`;

        const rootResp = await httpRequest(`${baseHttp}/`);
        expect(rootResp.status).toBe(302);
        expect(rootResp.headers.location).toBe('/pyvn-academy/');
        expect(rootResp.headers['cross-origin-opener-policy']).toBe('same-origin');
        expect(rootResp.headers['cross-origin-embedder-policy']).toBe(
          'credentialless',
        );

        const appResp = await httpRequest(`${baseHttp}/pyvn-academy/`);
        expect(appResp.status).toBe(200);
        expect(appResp.headers['content-type']).toContain('text/html');
        expect(appResp.headers['cross-origin-resource-policy']).toBe(
          'same-origin',
        );

        const jsResp = await httpRequest(
          `${baseHttp}/pyvn-academy/assets/app.js`,
        );
        expect(jsResp.status).toBe(200);
        expect(jsResp.headers['content-type']).toContain(
          'application/javascript',
        );
        expect(jsResp.headers['cache-control']).toContain('immutable');

        const fontResp = await httpRequest(
          `${baseHttp}/pyvn-academy/assets/font.woff2`,
        );
        expect(fontResp.status).toBe(200);
        expect(fontResp.headers['content-type']).toBe('font/woff2');

        const traversalResolved = resolveDistFile(
          tempDir,
          '/pyvn-academy/../package.json',
          '/pyvn-academy/',
        );
        expect(traversalResolved.status).toBe(403);

        const traversalResp = await httpRequest(
          `${baseHttp}/pyvn-academy/%2e%2e/package.json`,
        );
        expect([403, 404]).toContain(traversalResp.status);
        expect(traversalResp.body).not.toContain('"name"');
        expect(traversalResp.headers['cross-origin-opener-policy']).toBe(
          'same-origin',
        );
      } finally {
        await new Promise<void>((resolve) =>
          started.server.close(() => resolve()),
        );
      }
    } finally {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it('hiển thị Gói học Offline: Sẵn sàng 100%, nút kiểm tra thủ công và tự đồng bộ bù GitHub Gist khi có mạng lại', async () => {
    expect(
      isOfflinePackReady({
        phase: 'ready',
        loaded: 42,
        total: 42,
        currentFile: '',
      }),
    ).toBe(true);
    expect(
      isOfflinePackReady({
        phase: 'caching',
        loaded: 20,
        total: 42,
        currentFile: '',
      }),
    ).toBe(false);

    const postMessageSpy = vi.fn();
    const messageListeners: Array<(event: MessageEvent) => void> = [];
    const mockSw = {
      postMessage: postMessageSpy,
      state: 'activated',
    } as unknown as ServiceWorker;

    Object.defineProperty(navigator, 'serviceWorker', {
      configurable: true,
      value: {
        controller: mockSw,
        register: vi.fn().mockResolvedValue({ active: mockSw }),
        getRegistration: vi.fn().mockResolvedValue({ active: mockSw }),
        ready: Promise.resolve({ active: mockSw }),
        addEventListener: (type: string, cb: (event: MessageEvent) => void) => {
          if (type === 'message') messageListeners.push(cb);
        },
        removeEventListener: vi.fn(),
      },
    });

    class MockWorker {
      onmessage: ((event: MessageEvent) => void) | null = null;
      onerror: ((event: ErrorEvent) => void) | null = null;
      postMessage = vi.fn();
      terminate = vi.fn();
    }
    vi.stubGlobal('Worker', MockWorker);

    registerPyodideServiceWorker();

    render(<App />);
    await screen.findByTestId('lesson-workspace');

    const readyPayload: SwPrecacheState = {
      phase: 'ready',
      loaded: 35,
      total: 35,
      appLoaded: 30,
      appTotal: 30,
      pyodideLoaded: 5,
      pyodideTotal: 5,
      currentFile: '',
    };
    act(() => {
      for (const cb of messageListeners) {
        cb({
          data: { type: 'SW_PRECACHE_STATUS', payload: readyPayload },
        } as MessageEvent);
      }
    });

    fireEvent.mouseEnter(screen.getByTestId('colab-status-pill'));
    expect(await screen.findByTestId('offline-pack-status')).toHaveTextContent(
      'Sẵn sàng 100%',
    );
    fireEvent.click(screen.getByTestId('refresh-offline-pack-btn'));
    await waitFor(() =>
      expect(postMessageSpy).toHaveBeenCalledWith({
        type: 'SW_REFRESH_OFFLINE_PACK',
      }),
    );

    // Đẩy lại trạng thái ready để kiểm tra trong BackupSyncModal
    act(() => {
      for (const cb of messageListeners) {
        cb({
          data: { type: 'SW_PRECACHE_STATUS', payload: readyPayload },
        } as MessageEvent);
      }
    });

    fireEvent.click(screen.getByTestId('topbar-backup-btn'));
    expect(screen.getByTestId('backup-offline-status-text')).toHaveTextContent(
      'Gói học Offline: Sẵn sàng 100%',
    );

    // Giả lập mất mạng -> đẩy Gist bị hoãn -> có mạng lại tự đồng bộ bù
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue({ ok: true, json: async () => ({ id: 'gist123' }) } as Response);

    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      get: () => false,
    });
    fireEvent(window, new Event('offline'));

    fireEvent.click(screen.getByTestId('backup-tab-gist'));
    expect(screen.getByTestId('gist-offline-notice')).toBeInTheDocument();

    fireEvent.change(screen.getByTestId('backup-pat-input'), {
      target: { value: 'ghp_test_token_123456' },
    });
    fireEvent.change(screen.getByTestId('backup-gist-id-input'), {
      target: { value: 'gist123' },
    });
    fireEvent.click(screen.getByTestId('backup-push-gist-btn'));

    expect(screen.getByTestId('backup-feedback-banner')).toHaveTextContent(
      'Đang ngoại tuyến',
    );
    expect(fetchSpy).not.toHaveBeenCalled();

    Object.defineProperty(navigator, 'onLine', {
      configurable: true,
      get: () => true,
    });
    fireEvent(window, new Event('online'));

    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1));
  });
});
