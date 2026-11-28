export type SwPrecachePhase =
  | 'idle'
  | 'caching'
  | 'ready'
  | 'unsupported'
  | 'error';

export interface SwPrecacheState {
  phase: SwPrecachePhase;
  loaded: number;
  total: number;
  currentFile: string;
  error?: string;
}

const DEFAULT_TOTAL_CORE_FILES = 5;

let currentState: SwPrecacheState = {
  phase: 'idle',
  loaded: 0,
  total: DEFAULT_TOTAL_CORE_FILES,
  currentFile: '',
};

const listeners = new Set<(state: SwPrecacheState) => void>();
let initialized = false;

function notify(next: SwPrecacheState): void {
  currentState = next;
  for (const listener of listeners) {
    listener(currentState);
  }
}

export function getSwPrecacheState(): SwPrecacheState {
  return currentState;
}

export function subscribeSwPrecache(
  listener: (state: SwPrecacheState) => void,
): () => void {
  listeners.add(listener);
  listener(currentState);
  return () => {
    listeners.delete(listener);
  };
}

export function registerPyodideServiceWorker(): void {
  if (initialized) return;
  initialized = true;

  if (
    typeof window === 'undefined' ||
    typeof navigator === 'undefined' ||
    !('serviceWorker' in navigator)
  ) {
    notify({
      phase: 'unsupported',
      loaded: 0,
      total: DEFAULT_TOTAL_CORE_FILES,
      currentFile: '',
    });
    return;
  }

  navigator.serviceWorker.addEventListener('message', (event: MessageEvent) => {
    const data = event.data as
      | { type?: string; payload?: Partial<SwPrecacheState> }
      | undefined;
    if (data?.type === 'SW_PRECACHE_STATUS' && data.payload) {
      notify({
        phase: data.payload.phase ?? 'caching',
        loaded: data.payload.loaded ?? 0,
        total: data.payload.total ?? DEFAULT_TOTAL_CORE_FILES,
        currentFile: data.payload.currentFile ?? '',
        error: data.payload.error,
      });
    }
  });

  const tryReloadForCrossOriginIsolation = () => {
    if (!window.isSecureContext || window.crossOriginIsolated) {
      return;
    }
    try {
      const reloadKey = 'pyvn-coi-reloaded';
      if (window.sessionStorage.getItem(reloadKey) === '1') {
        return;
      }
      window.sessionStorage.setItem(reloadKey, '1');
      window.location.reload();
    } catch {
      // Ignore storage access errors in restricted browser contexts
    }
  };

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    tryReloadForCrossOriginIsolation();
  });

  const register = async () => {
    try {
      const baseUrl = import.meta.env.BASE_URL || '/';
      const swUrl = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}sw.js`;
      const registration = await navigator.serviceWorker.register(swUrl, {
        scope: baseUrl,
      });
      const target =
        registration.active ??
        registration.installing ??
        registration.waiting ??
        navigator.serviceWorker.controller;
      target?.postMessage({ type: 'SW_CHECK_PRECACHE' });
      if (navigator.serviceWorker.controller && !window.crossOriginIsolated) {
        tryReloadForCrossOriginIsolation();
      }
    } catch (err) {
      notify({
        phase: 'error',
        loaded: 0,
        total: DEFAULT_TOTAL_CORE_FILES,
        currentFile: '',
        error: err instanceof Error ? err.message : String(err),
      });
    }
  };

  if (document.readyState === 'complete') {
    void register();
  } else {
    window.addEventListener('load', () => void register(), { once: true });
  }
}
