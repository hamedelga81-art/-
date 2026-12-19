import { useCallback, useEffect, useState } from 'react';
import type { ThemeMode } from '../types/store';

const THEME_STORAGE_KEY = 'kenan_theme_mode';

function readStoredMode(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      return raw;
    }
    return 'system';
  } catch {
    return 'system';
  }
}

function getSystemPrefersDark(): boolean {
  return Boolean(
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches,
  );
}

function applyThemeClass(mode: ThemeMode): boolean {
  const shouldBeDark = mode === 'dark' || (mode === 'system' && getSystemPrefersDark());
  const root = document.documentElement;
  if (shouldBeDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  return shouldBeDark;
}

export function useTheme() {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => readStoredMode());
  const [resolvedDark, setResolvedDark] = useState<boolean>(() =>
    applyThemeClass(readStoredMode()),
  );

  useEffect(() => {
    setResolvedDark(applyThemeClass(themeMode));
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
  }, [themeMode]);

  useEffect(() => {
    if (themeMode !== 'system' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      setResolvedDark(applyThemeClass('system'));
    };
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [themeMode]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
  }, []);

  const toggleLightDark = useCallback(() => {
    setThemeModeState((prev) => {
      if (prev === 'dark') return 'light';
      if (prev === 'light') return 'dark';
      return getSystemPrefersDark() ? 'light' : 'dark';
    });
  }, []);

  return {
    themeMode,
    resolvedDark,
    setThemeMode,
    toggleLightDark,
  };
}
