export interface OfflineManifestPayload {
  version: string;
  generatedAt: string;
  urls: string[];
}

export function normalizeRelativePath(relPath: string): string;

export function shouldPrecacheRelativePath(relPath: string): boolean;

export function buildOfflineManifestPayload(
  relativeFilePaths: string[],
  generatedAt?: string,
): OfflineManifestPayload;

export function collectRelativeFilesRecursive(distDir: string): string[];
