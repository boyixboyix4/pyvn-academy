import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_ROOT_FILES = new Set([
  'index.html',
  'manifest.webmanifest',
]);

const IGNORED_FILES = new Set([
  'sw.js',
  'offline-manifest.json',
  '_headers',
  'robots.txt',
]);

const ALLOWED_ASSET_EXTENSIONS = new Set(['.js', '.css', '.woff2']);
const ALLOWED_ICON_EXTENSIONS = new Set(['.svg', '.png', '.ico', '.webp']);

/**
 * Chuẩn hóa đường dẫn tương đối thành dạng POSIX không có `./` hay `/` ở đầu.
 */
export function normalizeRelativePath(relPath) {
  return relPath
    .replace(/\\/g, '/')
    .replace(/^(\.\/)+/, '')
    .replace(/^\/+/, '');
}

/**
 * Quyết định tệp trong thư mục `dist/` có cần được Service Worker precache cho chế độ Offline 100% hay không.
 * - Giữ toàn bộ JS/CSS chunk (`M1..M11`, `Evolution`, `pyodide.worker`, `katex`, ...), font `.woff2` (KaTeX + Be Vietnam Pro + JetBrains Mono), icon & `index.html`/`manifest.webmanifest`.
 * - Bỏ qua `.ttf`, `.woff`, `.map` để tránh tải trùng lặp gây phình dung lượng gói precache.
 */
export function shouldPrecacheRelativePath(relPath) {
  const normalized = normalizeRelativePath(relPath);
  if (!normalized || IGNORED_FILES.has(normalized)) {
    return false;
  }

  if (ALLOWED_ROOT_FILES.has(normalized)) {
    return true;
  }

  const ext = path.posix.extname(normalized).toLowerCase();

  if (normalized.startsWith('icons/')) {
    return ALLOWED_ICON_EXTENSIONS.has(ext);
  }

  if (normalized.startsWith('assets/')) {
    return ALLOWED_ASSET_EXTENSIONS.has(ext);
  }

  return false;
}

/**
 * Sinh payload JSON chuẩn cho `dist/offline-manifest.json`.
 * Danh sách `urls` luôn bắt đầu bằng `'./'` và `'./index.html'`, sắp xếp ổn định, không trùng lặp.
 */
export function buildOfflineManifestPayload(relativeFilePaths, generatedAt = new Date().toISOString()) {
  const uniquePaths = new Set();

  for (const rawPath of relativeFilePaths) {
    const normalized = normalizeRelativePath(rawPath);
    if (shouldPrecacheRelativePath(normalized)) {
      uniquePaths.add(`./${normalized}`);
    }
  }

  const orderedRest = Array.from(uniquePaths)
    .filter((item) => item !== './index.html')
    .sort((a, b) => a.localeCompare(b));

  const urls = ['./', './index.html', ...orderedRest];
  const version = crypto
    .createHash('sha256')
    .update(urls.join('\n'))
    .digest('hex')
    .slice(0, 12);

  return {
    version,
    generatedAt,
    urls,
  };
}

/**
 * Quét đệ quy toàn bộ tệp trong thư mục `distDir` và trả về đường dẫn tương đối.
 */
export function collectRelativeFilesRecursive(distDir) {
  if (!fs.existsSync(distDir)) {
    return [];
  }

  const results = [];

  function walk(currentDir, prefix) {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const nextRel = prefix ? `${prefix}/${entry.name}` : entry.name;
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath, nextRel);
      } else if (entry.isFile()) {
        results.push(nextRel);
      }
    }
  }

  walk(distDir, '');
  return results;
}
