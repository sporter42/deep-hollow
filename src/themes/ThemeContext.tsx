import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';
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

/** Holds the chosen theme and dresses the page in it: colours, tab title, tab icon. */
export function ThemeProvider({ children }: { readonly children: ReactNode }) {
  const [theme, setTheme] = useState(loadTheme);

  // Before paint, so a saved theme never flashes the default colours first.
  useLayoutEffect(() => applyToPage(theme), [theme]);

  const cycleTheme = () => {
    const next = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length] ?? DEFAULT_THEME;
    try {
      localStorage.setItem(STORAGE_KEY, next.id);
    } catch {
      // Unsaved, the choice still lasts until the page is reloaded.
    }
    setTheme(next);
  };

  return <ThemeContext.Provider value={{ theme, cycleTheme }}>{children}</ThemeContext.Provider>;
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
  for (const [name, value] of Object.entries(theme.colors) as [keyof ThemeColors, string][]) {
    root.style.setProperty(cssVariable(name), value);
  }
  document.title = theme.text.name;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.colors.bg);
  document.querySelector('link[rel="icon"]')?.setAttribute('href', theme.iconHref);
}

/** `bgGlow` → `--color-bg-glow`. */
function cssVariable(name: string): string {
  return `--color-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
}
