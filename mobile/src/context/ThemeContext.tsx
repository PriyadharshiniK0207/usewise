import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from 'react-native';
import { ACCENT_THEMES, AccentThemeId, buildPalette, ColorPalette } from '../theme/colors';
import { ThemeOption } from '../types/api';

const ACCENT_STORAGE_KEY = 'usewise.accentTheme.v2';
const CUSTOM_HEX_STORAGE_KEY = 'usewise.customHex.v2';
const MODE_STORAGE_KEY = 'usewise.themeMode.v2';

interface ThemeContextValue {
  themePreference: ThemeOption;
  setLocalThemeMode: (mode: ThemeOption) => Promise<void>;
  accentTheme: AccentThemeId;
  customHex: string;
  setAccentTheme: (next: AccentThemeId) => Promise<void>;
  setCustomColor: (hex: string) => Promise<void>;
  isDark: boolean;
  colors: ColorPalette;
}

const ThemeContext = createContext<ThemeContextValue>({
  themePreference: 'system',
  setLocalThemeMode: async () => undefined,
  accentTheme: 'emerald',
  customHex: '#0D9488',
  setAccentTheme: async () => undefined,
  setCustomColor: async () => undefined,
  isDark: false,
  colors: buildPalette(false, 'emerald')
});

export function ThemeProvider({
  themePreference: remotePreference,
  children
}: {
  themePreference: ThemeOption;
  children: React.ReactNode;
}) {
  const systemScheme = useColorScheme();
  const [accentTheme, setAccentState] = useState<AccentThemeId>('emerald');
  const [customHex, setCustomHexState] = useState<string>('#0D9488');
  const [localMode, setLocalModeState] = useState<ThemeOption | null>(null);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      AsyncStorage.getItem(ACCENT_STORAGE_KEY),
      AsyncStorage.getItem(CUSTOM_HEX_STORAGE_KEY),
      AsyncStorage.getItem(MODE_STORAGE_KEY)
    ])
      .then(([savedAccent, savedHex, savedMode]) => {
        if (!mounted) return;
        if (savedHex && /^#[0-9a-fA-F]{6}$/.test(savedHex)) {
          setCustomHexState(savedHex.toUpperCase());
        }
        if (
          savedAccent === 'custom' ||
          ACCENT_THEMES.some((p) => p.id === savedAccent)
        ) {
          setAccentState(savedAccent as AccentThemeId);
        }
        if (savedMode === 'system' || savedMode === 'light' || savedMode === 'dark') {
          setLocalModeState(savedMode);
        }
      })
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  const setAccentTheme = useCallback(async (next: AccentThemeId) => {
    setAccentState(next);
    void AsyncStorage.setItem(ACCENT_STORAGE_KEY, next).catch(() => undefined);
  }, []);

  const setCustomColor = useCallback(async (hex: string) => {
    const normalized = hex.toUpperCase();
    setCustomHexState(normalized);
    setAccentState('custom');
    void Promise.all([
      AsyncStorage.setItem(CUSTOM_HEX_STORAGE_KEY, normalized),
      AsyncStorage.setItem(ACCENT_STORAGE_KEY, 'custom')
    ]).catch(() => undefined);
  }, []);

  const setLocalThemeMode = useCallback(async (mode: ThemeOption) => {
    // Update React state synchronously (0ms UI switch!), persist asynchronously in background
    setLocalModeState(mode);
    void AsyncStorage.setItem(MODE_STORAGE_KEY, mode).catch(() => undefined);
  }, []);

  const activePreference: ThemeOption = localMode ?? remotePreference;
  const isDark =
    activePreference === 'dark' || (activePreference === 'system' && systemScheme === 'dark');

  const value = useMemo<ThemeContextValue>(
    () => ({
      themePreference: activePreference,
      setLocalThemeMode,
      accentTheme,
      customHex,
      setAccentTheme,
      setCustomColor,
      isDark,
      colors: buildPalette(isDark, accentTheme, customHex)
    }),
    [
      activePreference,
      setLocalThemeMode,
      accentTheme,
      customHex,
      setAccentTheme,
      setCustomColor,
      isDark
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
