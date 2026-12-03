import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider } from '@mui/material';
import App from './App';
import { ThemeModeProvider, useThemeMode } from './theme';
import './styles.css';

function ThemedApp() {
  const { theme, mode } = useThemeMode();
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div data-theme={mode === 'system' && theme.palette.mode === 'dark' ? 'dark' : mode}>
        <BrowserRouter><App /></BrowserRouter>
      </div>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode><ThemeModeProvider><ThemedApp /></ThemeModeProvider></StrictMode>
);
