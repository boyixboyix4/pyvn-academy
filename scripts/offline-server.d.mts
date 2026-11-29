import type http from 'node:http';

export const COOP_COEP_HEADERS: Record<string, string>;
export const MIME_TYPES: Record<string, string>;

export function detectBasePath(distDir: string): string;

export function resolveDistFile(
  distDir: string,
  urlPathname: string,
  detectedBase?: string,
): { status: number; filePath: string | null };

export function createOfflineServer(options?: {
  distDir?: string;
  host?: string;
}): {
  server: http.Server;
  detectedBase: string;
  distDir: string;
};

export function startOfflineServer(options?: {
  distDir?: string;
  host?: string;
  port?: number;
  open?: boolean;
}): Promise<{
  server: http.Server;
  port: number;
  url: string;
  detectedBase: string;
}>;
