import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useMediaQuery, createTheme, type Theme } from '@mui/material';

export type ThemeMode = 'light' | 'amoled' | 'system';

type ThemeContextValue = {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  theme: Theme;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useThemeMode() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useThemeMode must be used inside ThemeModeProvider');
  return value;
}

function storedMode(): ThemeMode {
  // Every fresh application launch starts in the requested light appearance.
  // The picker still changes the appearance immediately for the current session.
  return 'light';
}

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const systemDark = useMediaQuery('(prefers-color-scheme: dark)');
  const [mode, setModeState] = useState<ThemeMode>(storedMode);
  const resolvedDark = mode === 'amoled' || (mode === 'system' && systemDark);

  useEffect(() => {
    document.documentElement.dataset.theme = mode === 'system' && resolvedDark ? 'dark' : mode;
  }, [mode, resolvedDark]);

  const setMode = (next: ThemeMode) => {
    setModeState(next);
  };

  const theme = useMemo(() => createTheme({
    palette: resolvedDark
      ? {
          mode: 'dark',
          primary: { main: '#7dd3fc' },
          secondary: { main: '#a78bfa' },
          background: { default: mode === 'amoled' ? '#000000' : '#080b12', paper: mode === 'amoled' ? '#050608' : '#0f1420' },
          text: { primary: '#f6f8fb', secondary: '#b8c1d1' },
          divider: 'rgba(255,255,255,.10)',
        }
      : {
          mode: 'light',
          primary: { main: '#2161ff' },
          secondary: { main: '#7c3aed' },
          background: { default: '#f4f7fb', paper: '#ffffff' },
          text: { primary: '#142033', secondary: '#5d6a7b' },
          divider: 'rgba(20,32,51,.10)',
        },
    shape: { borderRadius: 20 },
    typography: {
      fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      fontSize: 16,
      h1: { fontSize: 'clamp(2rem, 3.3vw, 3rem)', lineHeight: 1.08, fontWeight: 800, letterSpacing: '-0.04em' },
      h2: { fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.03em' },
      h3: { fontWeight: 850, lineHeight: 1.05, letterSpacing: '-0.03em' },
      h4: { fontWeight: 850, lineHeight: 1.08, letterSpacing: '-0.03em' },
      h5: { fontWeight: 800, lineHeight: 1.16 },
      h6: { fontWeight: 800, lineHeight: 1.18 },
      button: { textTransform: 'none', fontWeight: 760 },
    },
    components: {
      MuiButton: {
        styleOverrides: { root: { minHeight: 44, borderRadius: 14 } },
      },
      MuiIconButton: {
        styleOverrides: { root: { borderRadius: 14 } },
      },
      MuiTextField: {
        defaultProps: { size: 'medium' },
      },
      MuiCard: {
        styleOverrides: { root: { borderRadius: 24 } },
      },
      MuiDialog: {
        styleOverrides: { paper: { borderRadius: 24 } },
      },
    },
  }), [resolvedDark, mode]);

  return <ThemeContext.Provider value={{ mode, setMode, theme }}>{children}</ThemeContext.Provider>;
}
