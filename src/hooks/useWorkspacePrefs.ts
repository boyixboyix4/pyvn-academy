import { useCallback, useEffect, useState } from 'react';

export type LayoutMode = 'notebook' | 'split';
export type RailDrawer = null | 'outline' | 'files' | 'scratchpad' | 'notes';

const PREFS_STORAGE_KEY = 'pyvn-academy-workspace-prefs';

interface StoredPrefs {
  layoutMode: LayoutMode;
  manualLayoutPinned: boolean;
  splitRatio: number;
  editorHeightPx: number;
}

const DEFAULT_PREFS: StoredPrefs = {
  layoutMode: 'notebook',
  manualLayoutPinned: false,
  splitRatio: 44,
  editorHeightPx: 300,
};

function clampSplitRatio(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_PREFS.splitRatio;
  return Math.min(68, Math.max(28, Math.round(value)));
}

function clampEditorHeightPx(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_PREFS.editorHeightPx;
  return Math.min(620, Math.max(180, Math.round(value)));
}

function readStoredPrefs(): StoredPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
    return {
      layoutMode: parsed.layoutMode === 'split' ? 'split' : 'notebook',
      manualLayoutPinned: Boolean(parsed.manualLayoutPinned),
      splitRatio: clampSplitRatio(
        typeof parsed.splitRatio === 'number'
          ? parsed.splitRatio
          : DEFAULT_PREFS.splitRatio,
      ),
      editorHeightPx: clampEditorHeightPx(
        typeof parsed.editorHeightPx === 'number'
          ? parsed.editorHeightPx
          : DEFAULT_PREFS.editorHeightPx,
      ),
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function useWorkspacePrefs() {
  const [prefs, setPrefs] = useState<StoredPrefs>(() => readStoredPrefs());
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [activeDrawer, setActiveDrawer] = useState<RailDrawer>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors
    }
  }, [prefs]);

  const toggleLayoutMode = useCallback(() => {
    setPrefs((prev) => ({
      ...prev,
      layoutMode: prev.layoutMode === 'notebook' ? 'split' : 'notebook',
      manualLayoutPinned: true,
    }));
  }, []);

  const setLayoutModeDirect = useCallback((mode: LayoutMode) => {
    setPrefs((prev) => ({
      ...prev,
      layoutMode: mode,
      manualLayoutPinned: true,
    }));
  }, []);

  const suggestLayoutForTier = useCallback(
    (tier: 'concept' | 'parsons' | 'challenge') => {
      if (tier !== 'challenge') return;
      setPrefs((prev) => {
        if (prev.manualLayoutPinned || prev.layoutMode === 'split') {
          return prev;
        }
        return { ...prev, layoutMode: 'split' };
      });
    },
    [],
  );

  const setSplitRatio = useCallback((ratio: number) => {
    setPrefs((prev) => ({
      ...prev,
      splitRatio: clampSplitRatio(ratio),
    }));
  }, []);

  const setEditorHeightPx = useCallback((heightPx: number) => {
    setPrefs((prev) => ({
      ...prev,
      editorHeightPx: clampEditorHeightPx(heightPx),
    }));
  }, []);

  const toggleFocusMode = useCallback(() => {
    setFocusMode((prev) => {
      const next = !prev;
      if (next) {
        setActiveDrawer(null);
      }
      return next;
    });
  }, []);

  const toggleDrawer = useCallback((drawer: Exclude<RailDrawer, null>) => {
    setActiveDrawer((prev) => (prev === drawer ? null : drawer));
  }, []);

  const closeDrawer = useCallback(() => {
    setActiveDrawer(null);
  }, []);

  return {
    layoutMode: prefs.layoutMode,
    manualLayoutPinned: prefs.manualLayoutPinned,
    splitRatio: prefs.splitRatio,
    editorHeightPx: prefs.editorHeightPx,
    focusMode,
    activeDrawer,
    toggleLayoutMode,
    setLayoutModeDirect,
    suggestLayoutForTier,
    setSplitRatio,
    setEditorHeightPx,
    setFocusMode,
    toggleFocusMode,
    setActiveDrawer,
    toggleDrawer,
    closeDrawer,
  };
}
