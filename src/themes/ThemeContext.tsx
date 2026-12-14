import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { DEFAULT_THEME, THEMES } from './registry';
import type { Theme, ThemeColors } from './types';

const STORAGE_KEY = 'deep-hollow:theme';

interface ThemeControls {
  readonly theme: Theme;
  /** Switches to the next theme, wrapping around, and remembers it in this browser. */
  readonly cycleTheme: () => void;
}

const ThemeContext = createContext<ThemeControls>({ theme: DEFAULT_THEME, cycleTheme: () => {} });

export function useTheme(): ThemeControls {
  return useContext(ThemeContext);
}

/**
 * Holds the chosen theme and dresses the page in it: colours, tab title, tab icon.
 * Players choose with Shift-T, or with a theme's secret URL hash (e.g. `#wumpus`), which
 * works on phones too. Either way the choice is remembered in this browser.
 */
export function ThemeProvider({ children }: { readonly children: ReactNode }) {
  const [theme, setTheme] = useState(() => themeForHash() ?? loadTheme());

  // Before paint, so a saved theme never flashes the default colours first.
  useLayoutEffect(() => applyToPage(theme), [theme]);

  const choose = (next: Theme) => {
    saveTheme(next);
    setTheme(next);
  };

  useEffect(() => {
    const followHash = () => {
      const fromHash = themeForHash();
      if (fromHash) choose(fromHash);
    };
    followHash();
    window.addEventListener('hashchange', followHash);
    return () => window.removeEventListener('hashchange', followHash);
  }, []);

  const cycleTheme = () => choose(THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length] ?? DEFAULT_THEME);

  return <ThemeContext.Provider value={{ theme, cycleTheme }}>{children}</ThemeContext.Provider>;
}

function themeForHash(): Theme | undefined {
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  return THEMES.find((theme) => theme.secretHash === hash);
}

function saveTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme.id);
  } catch {
    // Unsaved, the choice still lasts until the page is reloaded.
  }
}

function loadTheme(): Theme {
  try {
    const id = localStorage.getItem(STORAGE_KEY);
    return THEMES.find((theme) => theme.id === id) ?? DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

function applyToPage(theme: Theme): void {
  const root = document.documentElement;
  // Clear the last theme's colours first, so an optional colour this theme leaves out falls back to its default.
  for (const property of [...root.style].filter((name) => name.startsWith('--color-'))) {
    root.style.removeProperty(property);
  }
  for (const [name, value] of Object.entries(theme.colors) as [keyof ThemeColors, string][]) {
    root.style.setProperty(cssVariable(name), value);
  }
  root.style.colorScheme = theme.colorScheme;
  document.title = theme.text.name;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.colors.bg);
  document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.setAttribute('href', theme.iconHref);
  document.querySelector('link[rel="icon"][type="image/png"]')?.setAttribute('href', theme.iconPngHref);
}

/** `bgGlow` → `--color-bg-glow`. */
function cssVariable(name: string): string {
  return `--color-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}
