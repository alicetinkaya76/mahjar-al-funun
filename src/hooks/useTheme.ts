import { useCallback, useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'mahjar-theme';

function readInitialTheme(): Theme {
  // index.html's bootstrap script should have set the attribute by now.
  const fromAttr = document.documentElement.getAttribute('data-theme') as
    | Theme
    | null;
  if (fromAttr === 'light' || fromAttr === 'dark') return fromAttr;

  // Fallback: localStorage / prefers-color-scheme.
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    /* localStorage blocked */
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

/**
 * Theme state management.
 *  • At mount, reads from <html data-theme="..."> (matches the
 *    pre-React FOUC-prevention bootstrap).
 *  • On change, syncs both DOM and localStorage.
 *  • Reactive to OS-level theme changes — when the user has not made
 *    a manual selection (localStorage empty), follow prefers-color-scheme.
 */
export function useTheme(): {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
} {
  const [theme, setThemeState] = useState<Theme>(readInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem(STORAGE_KEY)) return; // honour manual choice
      } catch {
        /* ignore */
      }
      setThemeState(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const setTheme = useCallback((t: Theme) => setThemeState(t), []);
  const toggleTheme = useCallback(
    () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark')),
    []
  );

  return { theme, setTheme, toggleTheme };
}
