/* PyVN Academy Service Worker — Precache Pyodide 314.0.7 core assets (COOP/COEP safe) */

const PYODIDE_VERSION = '314.0.7';
const CACHE_NAME = `pyvn-pyodide-v${PYODIDE_VERSION}-r3`;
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
    caches.open(CACHE_NAME).then(() => {
      // Do not block SW install on large WASM download; precache runs asynchronously
      void precachePyodideCore();
    }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith('pyvn-pyodide-') && key !== CACHE_NAME)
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

  // Inject COOP/COEP headers on same-origin responses when host (e.g. GitHub Pages)
  // does not send them natively, enabling SharedArrayBuffer / crossOriginIsolated.
  const requestUrl = new URL(request.url);
  if (
    requestUrl.origin === self.location.origin &&
    (request.cache !== 'only-if-cached' || request.mode === 'same-origin')
  ) {
    event.respondWith(
      (async () => {
        const response = await fetch(request);
        if (response.status === 0) {
          return response;
        }
        if (
          response.headers.get('Cross-Origin-Opener-Policy') === 'same-origin' &&
          response.headers.get('Cross-Origin-Embedder-Policy') === 'credentialless'
        ) {
          return response;
        }
        const newHeaders = new Headers(response.headers);
        newHeaders.set('Cross-Origin-Opener-Policy', 'same-origin');
        newHeaders.set('Cross-Origin-Embedder-Policy', 'credentialless');
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers: newHeaders,
        });
      })(),
    );
  }
});
