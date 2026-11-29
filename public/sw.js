/* PyVN Academy Service Worker — 100% Offline-First App Bundle + Pyodide 314.0.7 + COOP/COEP Safe */

const PYODIDE_VERSION = '314.0.7';
const CACHE_NAME = `pyvn-pyodide-v${PYODIDE_VERSION}-r17`;
const APP_SHELL_CACHE = 'pyvn-app-shell-v14';
const PYODIDE_BASE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const PRECACHE_CONCURRENCY = 6;

const PYODIDE_CORE_FILES = [
  'pyodide.mjs',
  'pyodide.asm.mjs',
  'pyodide.asm.wasm',
  'python_stdlib.zip',
  'pyodide-lock.json',
];

const PYODIDE_CORE_URLS = PYODIDE_CORE_FILES.map(
  (file) => `${PYODIDE_BASE_URL}${file}`,
);

let lastStatus = {
  phase: 'idle',
  loaded: 0,
  total: PYODIDE_CORE_FILES.length,
  appLoaded: 0,
  appTotal: 0,
  pyodideLoaded: 0,
  pyodideTotal: PYODIDE_CORE_FILES.length,
  currentFile: '',
  manifestVersion: '',
  updatedAt: '',
};

let activePrecachePromise = null;

function getDefaultAppShellUrls() {
  const scope = self.registration.scope;
  return [
    new URL('./', scope).href,
    new URL('./index.html', scope).href,
    new URL('./manifest.webmanifest', scope).href,
    new URL('./icons/favicon.svg', scope).href,
    new URL('./icons/icon-192.png', scope).href,
    new URL('./icons/icon-512.png', scope).href,
    new URL('./icons/icon-maskable-512.png', scope).href,
  ];
}

function getEssentialShellUrls() {
  const scope = self.registration.scope;
  return [
    new URL('./', scope).href,
    new URL('./index.html', scope).href,
    new URL('./manifest.webmanifest', scope).href,
    new URL('./icons/favicon.svg', scope).href,
    new URL('./icons/icon-192.png', scope).href,
  ];
}

function isJavascriptResponse(response) {
  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  return (
    contentType.includes('javascript') || contentType.includes('ecmascript')
  );
}

function withCrossOriginIsolationHeaders(response) {
  if (!response || response.status === 0 || response.type === 'opaque') {
    return response;
  }
  const hasAllHeaders =
    response.headers.get('Cross-Origin-Opener-Policy') === 'same-origin' &&
    response.headers.get('Cross-Origin-Embedder-Policy') === 'credentialless' &&
    response.headers.get('Cross-Origin-Resource-Policy') === 'same-origin';

  if (hasAllHeaders && !response.redirected) {
    return response;
  }

  const isNullBodyStatus =
    response.status === 204 ||
    response.status === 205 ||
    response.status === 304;
  const newHeaders = new Headers(response.headers);
  newHeaders.set('Cross-Origin-Opener-Policy', 'same-origin');
  newHeaders.set('Cross-Origin-Embedder-Policy', 'credentialless');
  newHeaders.set('Cross-Origin-Resource-Policy', 'same-origin');
  return new Response(isNullBodyStatus ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: newHeaders,
  });
}

async function fetchFreshSameOrigin(url) {
  const first = await fetch(url, {
    credentials: 'same-origin',
    cache: 'no-cache',
  });
  if (first.status !== 304) {
    return first;
  }
  return fetch(url, {
    credentials: 'same-origin',
    cache: 'reload',
  });
}

async function broadcastStatus(payload) {
  lastStatus = payload;
  const clients = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true,
  });
  for (const client of clients) {
    client.postMessage({
      type: 'SW_PRECACHE_STATUS',
      payload,
    });
  }
}

async function loadManifestUrls(appCache) {
  const scope = self.registration.scope;
  const manifestUrl = new URL('./offline-manifest.json', scope).href;
  let manifestData = null;

  try {
    const netResp = await fetch(manifestUrl, {
      credentials: 'same-origin',
      cache: 'no-cache',
    });
    const contentType = (netResp.headers.get('content-type') || '').toLowerCase();
    if (netResp.status === 200 && contentType.includes('json')) {
      const parsed = await netResp.clone().json();
      if (parsed && Array.isArray(parsed.urls) && parsed.urls.length > 0) {
        manifestData = parsed;
        await appCache.put(manifestUrl, netResp);
      }
    }
  } catch {
    // Đang ngoại tuyến: đọc lại offline-manifest.json đã lưu
  }

  if (!manifestData) {
    try {
      const cachedResp = await appCache.match(manifestUrl);
      if (cachedResp) {
        const parsed = await cachedResp.json();
        if (parsed && Array.isArray(parsed.urls) && parsed.urls.length > 0) {
          manifestData = parsed;
        }
      }
    } catch {
      // Bỏ qua lỗi đọc manifest từ cache
    }
  }

  if (!manifestData) {
    return {
      urls: getDefaultAppShellUrls(),
      version: 'shell-fallback',
    };
  }

  const seen = new Set();
  const resolvedUrls = [];
  for (const relUrl of manifestData.urls) {
    if (typeof relUrl !== 'string' || !relUrl.trim()) continue;
    try {
      const absUrl = new URL(relUrl, scope).href;
      if (!seen.has(absUrl)) {
        seen.add(absUrl);
        resolvedUrls.push(absUrl);
      }
    } catch {
      // Bỏ qua URL không hợp lệ
    }
  }

  return {
    urls: resolvedUrls.length > 0 ? resolvedUrls : getDefaultAppShellUrls(),
    version:
      typeof manifestData.version === 'string' ? manifestData.version : '',
  };
}

function formatShortLabel(url) {
  try {
    const pathname = new URL(url).pathname;
    const parts = pathname.split('/').filter(Boolean);
    return parts[parts.length - 1] || 'index.html';
  } catch {
    return url;
  }
}

async function precacheEssentialShell() {
  try {
    const cache = await caches.open(APP_SHELL_CACHE);
    const urls = getEssentialShellUrls();
    await Promise.allSettled(
      urls.map(async (url) => {
        const resp = await fetchFreshSameOrigin(url);
        if (resp.status === 200) {
          await cache.put(url, resp);
        }
      }),
    );
  } catch {
    // Bỏ qua nếu đang mất mạng khi cài đặt
  }
}

async function precacheFullOfflinePack({ forceRefresh = false } = {}) {
  if (activePrecachePromise) {
    if (!forceRefresh) {
      return activePrecachePromise;
    }
    await activePrecachePromise.catch(() => {});
  }

  const runPromise = (async () => {
    const appCache = await caches.open(APP_SHELL_CACHE);
    const pyodideCache = await caches.open(CACHE_NAME);
    const { urls: appUrls, version: manifestVersion } =
      await loadManifestUrls(appCache);

    const appTotal = appUrls.length;
    const pyodideTotal = PYODIDE_CORE_FILES.length;
    const total = appTotal + pyodideTotal;
    let appLoaded = 0;
    let pyodideLoaded = 0;
    let firstError = '';

    const emitProgress = async (phase, currentFile) => {
      await broadcastStatus({
        phase,
        loaded: appLoaded + pyodideLoaded,
        total,
        appLoaded,
        appTotal,
        pyodideLoaded,
        pyodideTotal,
        currentFile,
        manifestVersion,
        updatedAt: phase === 'ready' ? new Date().toISOString() : '',
      });
    };

    await emitProgress('caching', formatShortLabel(appUrls[0] || 'index.html'));

    // Giai đoạn 1: Precache toàn bộ App Shell, 11 học phần M1..M11, Tiến hóa, Worker & Font
    for (let i = 0; i < appUrls.length; i += PRECACHE_CONCURRENCY) {
      const batch = appUrls.slice(i, i + PRECACHE_CONCURRENCY);
      await Promise.all(
        batch.map(async (url) => {
          const parsedUrl = new URL(url);
          const isHashedAsset = parsedUrl.pathname.includes('/assets/');
          const isJsAsset = parsedUrl.pathname.endsWith('.js');
          const existing = await appCache.match(url);

          if (existing && !forceRefresh && isHashedAsset) {
            appLoaded += 1;
            return;
          }

          try {
            const resp = await fetchFreshSameOrigin(url);
            if (
              resp.status === 200 &&
              (!isJsAsset || isJavascriptResponse(resp))
            ) {
              await appCache.put(url, resp);
              appLoaded += 1;
              return;
            }
          } catch (err) {
            if (!firstError) {
              firstError = err instanceof Error ? err.message : String(err);
            }
          }

          // Nếu đang ngoại tuyến hoặc fetch thất bại nhưng đã có bản lưu sẵn trong cache -> giữ nguyên!
          if (existing) {
            appLoaded += 1;
          }
        }),
      );

      await emitProgress(
        'caching',
        formatShortLabel(batch[batch.length - 1] || ''),
      );
    }

    // Giai đoạn 2: Precache toàn bộ tệp lõi Pyodide 3.14 (WASM + stdlib)
    for (let i = 0; i < PYODIDE_CORE_URLS.length; i += 1) {
      const fileName = PYODIDE_CORE_FILES[i];
      const url = PYODIDE_CORE_URLS[i];
      const existing = await pyodideCache.match(url);

      if (existing && !forceRefresh) {
        pyodideLoaded += 1;
        await emitProgress('caching', fileName);
        continue;
      }

      await emitProgress('caching', fileName);

      try {
        const response = await fetch(url, {
          mode: 'cors',
          credentials: 'omit',
          cache: 'default',
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status} khi tải ${fileName}`);
        }
        await pyodideCache.put(url, response);
        pyodideLoaded += 1;
      } catch (err) {
        if (existing) {
          pyodideLoaded += 1;
        } else if (!firstError) {
          firstError = err instanceof Error ? err.message : String(err);
        }
      }

      await emitProgress('caching', fileName);
    }

    const totalLoaded = appLoaded + pyodideLoaded;
    const isComplete = appLoaded === appTotal && pyodideLoaded === pyodideTotal;

    await broadcastStatus({
      phase: isComplete ? 'ready' : 'error',
      loaded: totalLoaded,
      total,
      appLoaded,
      appTotal,
      pyodideLoaded,
      pyodideTotal,
      currentFile: '',
      manifestVersion,
      updatedAt: isComplete ? new Date().toISOString() : '',
      ...(isComplete
        ? {}
        : {
            error:
              firstError ||
              `Chưa đệm đủ tài nguyên (${totalLoaded}/${total}). Hãy kết nối mạng rồi thử kiểm tra lại.`,
          }),
    });
  })();

  activePrecachePromise = runPromise;
  try {
    await runPromise;
  } finally {
    if (activePrecachePromise === runPromise) {
      activePrecachePromise = null;
    }
  }
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    precacheEssentialShell().then(() => {
      void precacheFullOfflinePack();
    }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(
            (key) =>
              (key.startsWith('pyvn-pyodide-') && key !== CACHE_NAME) ||
              (key.startsWith('pyvn-app-shell-') && key !== APP_SHELL_CACHE),
          )
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
      void precacheFullOfflinePack();
    })(),
  );
});

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || typeof data !== 'object') return;
  if (data.type === 'SW_CHECK_PRECACHE') {
    if (lastStatus.phase === 'ready') {
      void broadcastStatus(lastStatus);
    } else {
      void precacheFullOfflinePack({ forceRefresh: false });
    }
  } else if (data.type === 'SW_REFRESH_OFFLINE_PACK') {
    void precacheFullOfflinePack({ forceRefresh: true });
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  // 1. Pyodide CDN WASM/stdlib: Cache-first (tối ưu Offline)
  if (request.url.startsWith(PYODIDE_BASE_URL)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request.url);
        if (cached) {
          return cached;
        }
        const networkResponse = await fetch(request.url, {
          mode: 'cors',
          credentials: 'omit',
        });
        if (networkResponse.ok) {
          event.waitUntil(
            cache.put(request.url, networkResponse.clone()).catch(() => {}),
          );
        }
        return networkResponse;
      })(),
    );
    return;
  }

  const requestUrl = new URL(request.url);

  // 2. Phòng thủ nếu có request Google Fonts cũ: Cache-first
  if (
    requestUrl.origin === 'https://fonts.googleapis.com' ||
    requestUrl.origin === 'https://fonts.gstatic.com'
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(APP_SHELL_CACHE);
        const cached = await cache.match(request.url);
        if (cached) {
          return cached;
        }
        const netResp = await fetch(request);
        if (netResp.ok) {
          event.waitUntil(
            cache.put(request.url, netResp.clone()).catch(() => {}),
          );
        }
        return netResp;
      })(),
    );
    return;
  }

  // 3. Yêu cầu Same-Origin: Hỗ trợ 100% Offline + giữ nguyên COOP/COEP
  if (
    requestUrl.origin === self.location.origin &&
    (request.cache !== 'only-if-cached' || request.mode === 'same-origin')
  ) {
    // 3a. Worker scripts: Cache-first cho file /assets/ đã hash, Network-first khi dev
    if (
      request.destination === 'worker' ||
      request.destination === 'sharedworker' ||
      request.destination === 'serviceworker'
    ) {
      event.respondWith(
        (async () => {
          const cache = await caches.open(APP_SHELL_CACHE);
          const isHashedWorker = requestUrl.pathname.includes('/assets/');
          if (isHashedWorker) {
            const cached = await cache.match(request.url);
            if (cached && isJavascriptResponse(cached)) {
              return withCrossOriginIsolationHeaders(cached);
            }
          }
          try {
            const response = await fetchFreshSameOrigin(request.url);
            if (response.ok && isJavascriptResponse(response)) {
              event.waitUntil(
                cache.put(request.url, response.clone()).catch(() => {}),
              );
            }
            return withCrossOriginIsolationHeaders(response);
          } catch (err) {
            const cached = await cache.match(request.url);
            if (cached) {
              return withCrossOriginIsolationHeaders(cached);
            }
            throw err;
          }
        })(),
      );
      return;
    }

    // 3b. Điều hướng trang (Navigation): Network-first, mất mạng trả index.html kèm COOP/COEP
    if (request.mode === 'navigate') {
      event.respondWith(
        (async () => {
          const cache = await caches.open(APP_SHELL_CACHE);
          const scopeUrl = new URL('./', self.registration.scope).href;
          const indexUrl = new URL('./index.html', self.registration.scope).href;
          try {
            const netResp = await fetch(request.url, {
              cache: 'no-cache',
              credentials: 'same-origin',
            });
            if (netResp.status === 200) {
              event.waitUntil(
                cache.put(request.url, netResp.clone()).catch(() => {}),
              );
            }
            return withCrossOriginIsolationHeaders(netResp);
          } catch {
            const cached =
              (await cache.match(request.url)) ||
              (await cache.match(indexUrl)) ||
              (await cache.match(scopeUrl));
            if (cached) {
              return withCrossOriginIsolationHeaders(cached);
            }
            return Response.error();
          }
        })(),
      );
      return;
    }

    // 3c. offline-manifest.json: Network-first có fallback cache
    if (requestUrl.pathname.endsWith('offline-manifest.json')) {
      event.respondWith(
        (async () => {
          const cache = await caches.open(APP_SHELL_CACHE);
          try {
            const netResp = await fetchFreshSameOrigin(request.url);
            if (netResp.status === 200) {
              event.waitUntil(
                cache.put(request.url, netResp.clone()).catch(() => {}),
              );
            }
            return withCrossOriginIsolationHeaders(netResp);
          } catch (err) {
            const cached = await cache.match(request.url);
            if (cached) {
              return withCrossOriginIsolationHeaders(cached);
            }
            throw err;
          }
        })(),
      );
      return;
    }

    // 3d. Chunk JS/CSS của M1..M11, Tiến hóa, KaTeX, font .woff2, icons, manifest: Cache-first
    if (
      requestUrl.pathname.includes('/assets/') ||
      requestUrl.pathname.includes('/icons/') ||
      requestUrl.pathname.endsWith('manifest.webmanifest')
    ) {
      event.respondWith(
        (async () => {
          const cache = await caches.open(APP_SHELL_CACHE);
          const cached =
            (await cache.match(request.url)) || (await cache.match(request));
          if (cached) {
            return withCrossOriginIsolationHeaders(cached);
          }
          const netResp = await fetchFreshSameOrigin(request.url);
          if (
            netResp.status === 200 &&
            (netResp.type === 'basic' || netResp.type === 'cors')
          ) {
            event.waitUntil(
              cache.put(request.url, netResp.clone()).catch(() => {}),
            );
          }
          return withCrossOriginIsolationHeaders(netResp);
        })(),
      );
      return;
    }

    // 3e. Các GET same-origin khác: Network-first kèm cache fallback & COOP/COEP
    event.respondWith(
      (async () => {
        const cache = await caches.open(APP_SHELL_CACHE);
        try {
          const response = await fetch(request);
          if (response.status === 200) {
            event.waitUntil(
              cache.put(request.url, response.clone()).catch(() => {}),
            );
          }
          return withCrossOriginIsolationHeaders(response);
        } catch (err) {
          const cached = await cache.match(request.url);
          if (cached) {
            return withCrossOriginIsolationHeaders(cached);
          }
          throw err;
        }
      })(),
    );
  }
});
