import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import {
  buildOfflineManifestPayload,
  collectRelativeFilesRecursive,
} from './scripts/offline-manifest-helper.mjs';

const COOP_COEP_HEADERS = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'credentialless',
} as const;

function pyvnOfflineManifestPlugin(): Plugin {
  let resolvedConfig: ResolvedConfig | null = null;
  let isBuildCommand = false;

  return {
    name: 'pyvn-offline-manifest',
    configResolved(config) {
      resolvedConfig = config;
      isBuildCommand = config.command === 'build';
    },
    closeBundle() {
      if (!isBuildCommand || !resolvedConfig) return;
      const outDir = path.resolve(
        resolvedConfig.root,
        resolvedConfig.build.outDir,
      );
      if (!fs.existsSync(outDir)) return;
      const files = collectRelativeFilesRecursive(outDir);
      const manifest = buildOfflineManifestPayload(files);
      fs.writeFileSync(
        path.join(outDir, 'offline-manifest.json'),
        `${JSON.stringify(manifest, null, 2)}\n`,
        'utf8',
      );
    },
  };
}

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react(), tailwindcss(), pyvnOfflineManifestPlugin()],
  server: {
    headers: COOP_COEP_HEADERS,
  },
  preview: {
    headers: COOP_COEP_HEADERS,
  },
  worker: {
    format: 'es',
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (
            /\/node_modules\/(react|react-dom|scheduler)\//.test(normalized)
          ) {
            return 'react-vendor';
          }
          if (/\/node_modules\/@codemirror\/merge\//.test(normalized)) {
            return 'codemirror-merge';
          }
          if (
            /\/node_modules\/(@codemirror|codemirror)\//.test(normalized)
          ) {
            return 'codemirror-core';
          }
          if (
            /\/node_modules\/(@lezer|style-mod|w3c-keyname|crelt)\//.test(
              normalized,
            )
          ) {
            return 'lezer-syntax';
          }
          if (/\/node_modules\/zod\//.test(normalized)) {
            return 'zod';
          }
          if (/\/node_modules\/jszip\//.test(normalized)) {
            return 'jszip';
          }
          if (/\/node_modules\/katex\//.test(normalized)) {
            return 'katex';
          }
          if (/\/src\/content\/evolution\//.test(normalized)) {
            return 'evolution-content';
          }
          return undefined;
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    exclude: ['e2e/**', 'node_modules/**', 'dist/**'],
  },
});
