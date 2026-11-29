import { useCallback, useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'pyvn-academy-theme';

function readStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function applyThemeToDom(theme: ThemeMode): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota / privacy errors
    }
  }
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (cb: () => void) => ViewTransitionLike;
};

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => readStoredTheme());

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  const setThemeDirect = useCallback(
    (next: ThemeMode, origin?: { x: number; y: number }) => {
      if (next === theme) return;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const doc = document as DocumentWithViewTransition;

      if (
        !prefersReducedMotion &&
        typeof doc.startViewTransition === 'function'
      ) {
        const x = origin?.x ?? window.innerWidth / 2;
        const y = origin?.y ?? 24;
        const maxRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y),
        );

        const transition = doc.startViewTransition(() => {
          flushSync(() => {
            setTheme(next);
          });
          applyThemeToDom(next);
        });

        transition.ready
          .then(() => {
            if (typeof document.documentElement.animate === 'function') {
              document.documentElement.animate(
                {
                  clipPath: [
                    `circle(0px at ${x}px ${y}px)`,
                    `circle(${maxRadius}px at ${x}px ${y}px)`,
                  ],
                },
                {
                  duration: 460,
                  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  pseudoElement: '::view-transition-new(root)',
                },
              );
            }
          })
          .catch(() => {
            // Fallback already applied synchronously
          });
        return;
      }

      document.documentElement.classList.add('theme-transitioning');
      setTheme(next);
      applyThemeToDom(next);
      window.setTimeout(() => {
        if (typeof document !== 'undefined') {
          document.documentElement.classList.remove('theme-transitioning');
        }
      }, 260);
    },
    [theme],
  );

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      setThemeDirect(theme === 'dark' ? 'light' : 'dark', origin);
    },
    [setThemeDirect, theme],
  );

  return { theme, setThemeDirect, toggleTheme };
}
