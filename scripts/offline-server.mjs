import { execFile } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const COOP_COEP_HEADERS = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'credentialless',
  'Cross-Origin-Resource-Policy': 'same-origin',
};

export const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.zip': 'application/zip',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * Tự động phát hiện base path mà bản build `dist/` đang sử dụng (`/` hoặc `/pyvn-academy/`).
 */
export function detectBasePath(distDir) {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    return '/';
  }
  const html = fs.readFileSync(indexPath, 'utf8');
  if (
    html.includes('"/pyvn-academy/') ||
    html.includes("'/pyvn-academy/") ||
    html.includes('/pyvn-academy/assets/')
  ) {
    return '/pyvn-academy/';
  }
  return '/';
}

/**
 * Ánh xạ pathname URL sang đường dẫn tệp an toàn bên trong `distDir`.
 */
export function resolveDistFile(distDir, urlPathname, detectedBase = '/') {
  const resolvedDist = path.resolve(distDir);
  let decoded = '/';
  try {
    decoded = decodeURIComponent(urlPathname || '/');
  } catch {
    return { status: 400, filePath: null };
  }

  let relative = decoded;
  if (detectedBase !== '/' && relative.startsWith(detectedBase)) {
    relative = relative.slice(detectedBase.length - 1);
  } else if (
    detectedBase !== '/' &&
    relative === detectedBase.slice(0, -1)
  ) {
    relative = '/';
  }

  const trimmed = relative.replace(/^\/+/, '');
  if (trimmed.split(/[\\/]/).some((segment) => segment === '..')) {
    return { status: 403, filePath: null };
  }

  const candidate = path.resolve(resolvedDist, trimmed || 'index.html');
  if (
    candidate !== resolvedDist &&
    !candidate.startsWith(`${resolvedDist}${path.sep}`)
  ) {
    return { status: 403, filePath: null };
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return { status: 200, filePath: candidate };
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    const dirIndex = path.join(candidate, 'index.html');
    if (fs.existsSync(dirIndex) && fs.statSync(dirIndex).isFile()) {
      return { status: 200, filePath: dirIndex };
    }
  }

  // Fallback SPA cho đường dẫn không có đuôi mở rộng
  const hasExtension = path.posix.extname(trimmed) !== '';
  const rootIndex = path.join(resolvedDist, 'index.html');
  if (!hasExtension && fs.existsSync(rootIndex)) {
    return { status: 200, filePath: rootIndex };
  }

  return { status: 404, filePath: null };
}

function getCacheControlHeader(filePath, distDir) {
  const rel = path.relative(distDir, filePath).replace(/\\/g, '/');
  if (
    rel === 'index.html' ||
    rel === 'sw.js' ||
    rel === 'offline-manifest.json'
  ) {
    return 'no-cache';
  }
  if (rel.startsWith('assets/')) {
    return 'public, max-age=31536000, immutable';
  }
  return 'public, max-age=3600';
}

export function createOfflineServer({ distDir, host = '127.0.0.1' } = {}) {
  const resolvedDist = path.resolve(distDir);
  const detectedBase = detectBasePath(resolvedDist);

  const server = http.createServer((req, res) => {
    const method = req.method || 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, {
        ...COOP_COEP_HEADERS,
        'Content-Type': 'text/plain; charset=utf-8',
      });
      res.end('Method Not Allowed');
      return;
    }

    const parsedUrl = new URL(
      req.url || '/',
      `http://${req.headers.host || host}`,
    );
    const pathname = parsedUrl.pathname;

    if (
      detectedBase !== '/' &&
      (pathname === '/' || pathname === detectedBase.slice(0, -1))
    ) {
      res.writeHead(302, {
        ...COOP_COEP_HEADERS,
        Location: detectedBase,
      });
      res.end();
      return;
    }

    const resolved = resolveDistFile(resolvedDist, pathname, detectedBase);
    if (resolved.status !== 200 || !resolved.filePath) {
      res.writeHead(resolved.status, {
        ...COOP_COEP_HEADERS,
        'Content-Type': 'text/plain; charset=utf-8',
      });
      res.end(
        resolved.status === 403
          ? 'Truy cập bị từ chối.'
          : 'Không tìm thấy tài nguyên.',
      );
      return;
    }

    const ext = path.extname(resolved.filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    const stat = fs.statSync(resolved.filePath);

    res.writeHead(200, {
      ...COOP_COEP_HEADERS,
      'Content-Type': contentType,
      'Content-Length': String(stat.size),
      'Cache-Control': getCacheControlHeader(resolved.filePath, resolvedDist),
    });

    if (method === 'HEAD') {
      res.end();
      return;
    }

    fs.createReadStream(resolved.filePath).pipe(res);
  });

  return { server, detectedBase, distDir: resolvedDist };
}

function listenWithFallbackPort(server, host, startPort, maxTries = 10) {
  return new Promise((resolve, reject) => {
    let attempt = 0;

    const tryPort = (portToTry) => {
      const onError = (err) => {
        server.off('listening', onListening);
        if (
          err &&
          err.code === 'EADDRINUSE' &&
          portToTry !== 0 &&
          attempt < maxTries
        ) {
          attempt += 1;
          tryPort(portToTry + 1);
          return;
        }
        reject(err);
      };

      const onListening = () => {
        server.off('error', onError);
        const addr = server.address();
        const actualPort =
          addr && typeof addr === 'object' ? addr.port : portToTry;
        resolve(actualPort);
      };

      server.once('error', onError);
      server.once('listening', onListening);
      server.listen(portToTry, host);
    };

    tryPort(startPort);
  });
}

function openBrowser(url) {
  if (process.platform === 'win32') {
    execFile('cmd.exe', ['/c', 'start', '', url], () => {});
  } else if (process.platform === 'darwin') {
    execFile('open', [url], () => {});
  } else {
    execFile('xdg-open', [url], () => {});
  }
}

export async function startOfflineServer({
  distDir,
  host = '127.0.0.1',
  port = 4179,
  open = true,
} = {}) {
  const resolvedDist = path.resolve(distDir);
  const { server, detectedBase } = createOfflineServer({
    distDir: resolvedDist,
    host,
  });
  const actualPort = await listenWithFallbackPort(server, host, port);
  const url = `http://${host}:${actualPort}${detectedBase}`;

  if (open) {
    openBrowser(url);
  }

  return { server, port: actualPort, url, detectedBase };
}

function parseCliArgs(argv) {
  let port = 4179;
  let open = true;
  let distDir = path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    '..',
    'dist',
  );

  for (const arg of argv) {
    if (arg === '--no-open') {
      open = false;
    } else if (arg.startsWith('--port=')) {
      const parsed = Number(arg.slice('--port='.length));
      if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 65535) {
        port = parsed;
      }
    } else if (arg.startsWith('--dist=')) {
      distDir = path.resolve(arg.slice('--dist='.length));
    }
  }

  return { port, open, distDir };
}

const isMainModule =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isMainModule) {
  const { port, open, distDir } = parseCliArgs(process.argv.slice(2));
  const indexFile = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexFile)) {
    console.error(
      `[PyVN Offline] Không tìm thấy bản build tại "${indexFile}".\nHãy chạy "npm run build" trước khi khởi động máy chủ offline.`,
    );
    process.exit(1);
  }

  startOfflineServer({ distDir, port, open })
    .then(({ server, url }) => {
      console.log('');
      console.log('=======================================================');
      console.log('  PyVN Academy — Máy chủ Offline cục bộ (COOP/COEP)');
      console.log('=======================================================');
      console.log(`  Địa chỉ mở học : ${url}`);
      console.log('  COOP / COEP    : Đã bật (SharedArrayBuffer sẵn sàng)');
      console.log('  Thư mục nguồn  :', distDir);
      console.log('  Nhấn Ctrl+C để tắt máy chủ khi học xong.');
      console.log('=======================================================');
      console.log('');

      const shutdown = () => {
        server.close(() => process.exit(0));
      };
      process.on('SIGINT', shutdown);
      process.on('SIGTERM', shutdown);
    })
    .catch((err) => {
      console.error('[PyVN Offline] Không thể khởi động máy chủ:', err);
      process.exit(1);
    });
}
