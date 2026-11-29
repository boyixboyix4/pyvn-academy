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
  appLoaded?: number;
  appTotal?: number;
  pyodideLoaded?: number;
  pyodideTotal?: number;
  manifestVersion?: string;
  updatedAt?: string;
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
let activeRegistration: ServiceWorkerRegistration | null = null;

function notify(next: SwPrecacheState): void {
  currentState = next;
  for (const listener of listeners) {
    listener(currentState);
  }
}

export function isOfflinePackReady(state: SwPrecacheState): boolean {
  if (state.phase !== 'ready' || state.total <= 0) {
    return false;
  }
  return state.loaded >= state.total;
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

function getTargetServiceWorker(
  registration: ServiceWorkerRegistration | null,
): ServiceWorker | null {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  return (
    registration?.active ??
    registration?.installing ??
    registration?.waiting ??
    navigator.serviceWorker.controller ??
    null
  );
}

export async function refreshOfflinePack(): Promise<void> {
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

  try {
    if (!activeRegistration) {
      activeRegistration =
        (await navigator.serviceWorker.getRegistration()) ?? null;
    }
    const target = getTargetServiceWorker(activeRegistration);
    if (!target) {
      registerPyodideServiceWorker();
      const readyReg = await navigator.serviceWorker.ready.catch(() => null);
      if (readyReg) {
        activeRegistration = readyReg;
      }
      const nextTarget = getTargetServiceWorker(activeRegistration);
      if (!nextTarget) {
        notify({
          phase: 'error',
          loaded: currentState.loaded,
          total: currentState.total,
          currentFile: '',
          error: 'Service Worker chưa sẵn sàng. Hãy tải lại trang để kích hoạt.',
        });
        return;
      }
      notify({
        ...currentState,
        phase: 'caching',
        error: undefined,
      });
      nextTarget.postMessage({ type: 'SW_REFRESH_OFFLINE_PACK' });
      return;
    }

    notify({
      ...currentState,
      phase: 'caching',
      error: undefined,
    });
    target.postMessage({ type: 'SW_REFRESH_OFFLINE_PACK' });
  } catch (err) {
    notify({
      ...currentState,
      phase: 'error',
      error: err instanceof Error ? err.message : String(err),
    });
  }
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
        appLoaded: data.payload.appLoaded,
        appTotal: data.payload.appTotal,
        pyodideLoaded: data.payload.pyodideLoaded,
        pyodideTotal: data.payload.pyodideTotal,
        manifestVersion: data.payload.manifestVersion,
        updatedAt: data.payload.updatedAt,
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
    navigator.serviceWorker.controller?.postMessage({
      type: 'SW_CHECK_PRECACHE',
    });
  });

  const register = async () => {
    try {
      const baseUrl = import.meta.env.BASE_URL || '/';
      const swUrl = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}sw.js`;
      const registration = await navigator.serviceWorker.register(swUrl, {
        scope: baseUrl,
      });
      activeRegistration = registration;
      const target = getTargetServiceWorker(registration);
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
