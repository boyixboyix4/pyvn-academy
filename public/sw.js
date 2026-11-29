/* PyVN Academy Service Worker — Offline PWA App Shell + Pyodide 314.0.7 Cache + COOP/COEP Safe */

const PYODIDE_VERSION = '314.0.7';
const CACHE_NAME = `pyvn-pyodide-v${PYODIDE_VERSION}-r13`;
const APP_SHELL_CACHE = 'pyvn-app-shell-v10';
const PYODIDE_BASE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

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
  currentFile: '',
};

function getAppShellUrls() {
  const scope = self.registration.scope;
  return [
    new URL('./', scope).href,
    new URL('./index.html', scope).href,
    new URL('./manifest.webmanifest', scope).href,
    new URL('./icons/favicon.svg', scope).href,
    new URL('./icons/icon-192.png', scope).href,
  ];
}

function withCrossOriginIsolationHeaders(response) {
  if (!response || response.status === 0 || response.type === 'opaque') {
    return response;
  }
  if (
    response.headers.get('Cross-Origin-Opener-Policy') === 'same-origin' &&
    response.headers.get('Cross-Origin-Embedder-Policy') === 'credentialless' &&
    response.headers.get('Cross-Origin-Resource-Policy') === 'same-origin'
  ) {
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

async function precacheAppShell() {
  try {
    const cache = await caches.open(APP_SHELL_CACHE);
    const urls = getAppShellUrls();
    await Promise.allSettled(
      urls.map(async (url) => {
        const resp = await fetch(url, { cache: 'no-cache' });
        if (resp.status === 200) {
          await cache.put(url, resp);
        }
      }),
    );
  } catch {
    // Ignore offline app-shell precache error
  }
}

async function precachePyodideCore() {
  try {
    const cache = await caches.open(CACHE_NAME);
    let loaded = 0;
    const total = PYODIDE_CORE_FILES.length;

    await broadcastStatus({
      phase: 'caching',
      loaded,
      total,
      currentFile: PYODIDE_CORE_FILES[0] || '',
    });

    for (let i = 0; i < PYODIDE_CORE_FILES.length; i += 1) {
      const fileName = PYODIDE_CORE_FILES[i];
      const url = PYODIDE_CORE_URLS[i];

      const existing = await cache.match(url);
      if (existing) {
        loaded += 1;
        await broadcastStatus({
          phase: loaded === total ? 'ready' : 'caching',
          loaded,
          total,
          currentFile: fileName,
        });
        continue;
      }

      await broadcastStatus({
        phase: 'caching',
        loaded,
        total,
        currentFile: fileName,
      });

      const response = await fetch(url, {
        mode: 'cors',
        credentials: 'omit',
        cache: 'default',
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} khi tải ${fileName}`);
      }
      await cache.put(url, response.clone());
      loaded += 1;
      await broadcastStatus({
        phase: loaded === total ? 'ready' : 'caching',
        loaded,
        total,
        currentFile: fileName,
      });
    }

    await broadcastStatus({
      phase: 'ready',
      loaded: total,
      total,
      currentFile: '',
    });
  } catch (err) {
    await broadcastStatus({
      phase: 'error',
      loaded: lastStatus.loaded,
      total: PYODIDE_CORE_FILES.length,
      currentFile: '',
      error: err instanceof Error ? err.message : String(err),
    });
  }
}

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    Promise.all([
      precacheAppShell(),
      caches.open(CACHE_NAME).then(() => {
        void precachePyodideCore();
      }),
    ]),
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
      void precachePyodideCore();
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
      void precachePyodideCore();
    }
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  // 1. Pyodide CDN WASM/stdlib cache-first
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
          void cache.put(request.url, networkResponse.clone());
        }
        return networkResponse;
      })(),
    );
    return;
  }

  // 2. Same-origin requests: App Shell offline support + COOP/COEP header injection
  const requestUrl = new URL(request.url);
  if (
    requestUrl.origin === self.location.origin &&
    (request.cache !== 'only-if-cached' || request.mode === 'same-origin')
  ) {
    // Worker scripts: bypass 304 traps, enforce JS + CORP/COOP/COEP headers, with cache fallback if offline
    if (
      request.destination === 'worker' ||
      request.destination === 'sharedworker' ||
      request.destination === 'serviceworker'
    ) {
      event.respondWith(
        (async () => {
          const cache = await caches.open(APP_SHELL_CACHE);
          try {
            const response = await fetchFreshSameOrigin(request.url);
            const contentType = response.headers.get('content-type') || '';
            if (
              response.ok &&
              (contentType.includes('javascript') ||
                contentType.includes('ecmascript'))
            ) {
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

    // Navigation requests: network-first (bypassing 304 conditional traps) with cached fallback
    if (request.mode === 'navigate') {
      event.respondWith(
        (async () => {
          const cache = await caches.open(APP_SHELL_CACHE);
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
            const fallbackUrl = new URL('./index.html', self.registration.scope).href;
            const cached =
              (await cache.match(request.url)) ||
              (await cache.match(fallbackUrl));
            if (cached) {
              return withCrossOriginIsolationHeaders(cached);
            }
            return Response.error();
          }
        })(),
      );
      return;
    }

    // Hashed assets, lazy module chunks & PWA icons/manifest: cache-first preserving request mode/credentials
    if (
      requestUrl.pathname.includes('/assets/') ||
      requestUrl.pathname.includes('/icons/') ||
      requestUrl.pathname.endsWith('manifest.webmanifest')
    ) {
      event.respondWith(
        (async () => {
          const cache = await caches.open(APP_SHELL_CACHE);
          const cached = await cache.match(request);
          if (cached) {
            return withCrossOriginIsolationHeaders(cached);
          }
          const netResp = await fetchFreshSameOrigin(request.url);
          if (
            netResp.status === 200 &&
            (netResp.type === 'basic' || netResp.type === 'cors')
          ) {
            event.waitUntil(
              cache.put(request, netResp.clone()).catch(() => {}),
            );
          }
          return withCrossOriginIsolationHeaders(netResp);
        })(),
      );
      return;
    }

    // Other same-origin GET requests: inject COOP/COEP
    event.respondWith(
      (async () => {
        const response = await fetch(request);
        return withCrossOriginIsolationHeaders(response);
      })(),
    );
  }
});
