import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';

import { theme as baseTheme } from '@/theme/colors';
import {
  THEME_IDS,
  THEME_META,
  THEME_COLORS,
  ThemeId,
} from '@/theme/themes';

// ─── Types ────────────────────────────────────────────────────────────────────

/** Any concrete theme ID, or 'system' to follow OS dark/light. */
export type ThemeMode = ThemeId | 'system';

/** Shape returned by useAppTheme() – identical to static `theme` + extras. */
export type AppThemeValue = {
  colors: { readonly [K in keyof typeof baseTheme.colors]: string };
  spacing: typeof baseTheme.spacing;
  radius: typeof baseTheme.radius;
  typography: typeof baseTheme.typography;
  touch: typeof baseTheme.touch;
  isDark: boolean;
  /** The concrete theme currently active (never 'system'). */
  themeId: ThemeId;
  /** Raw user selection — may be 'system'. */
  mode: ThemeMode;
  setMode: (m: ThemeMode) => Promise<void>;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const VALID_MODES = new Set<string>([...THEME_IDS, 'system']);

const isValidMode = (v: unknown): v is ThemeMode =>
  typeof v === 'string' && VALID_MODES.has(v);

// ─── Context ──────────────────────────────────────────────────────────────────

const STORAGE_KEY = '@focusum/theme-mode';

const AppThemeContext = createContext<AppThemeValue>({
  ...baseTheme,
  isDark: true,
  themeId: 'dark',
  mode: 'system',
  setMode: async () => {},
});

// ─── Provider ─────────────────────────────────────────────────────────────────

export const ThemeProvider = ({ children }: PropsWithChildren) => {
  const systemScheme = useColorScheme(); // 'light' | 'dark' | null
  const [mode, setModeState] = useState<ThemeMode>('system');

  // Load persisted mode once on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((v) => {
      if (isValidMode(v)) setModeState(v);
    });
  }, []);

  const setMode = async (m: ThemeMode) => {
    setModeState(m);
    await AsyncStorage.setItem(STORAGE_KEY, m);
  };

  // Resolve to a concrete ThemeId
  const themeId: ThemeId =
    mode === 'system'
      ? systemScheme === 'light'
        ? 'light'
        : 'dark'
      : mode;

  const meta = THEME_META.find((m) => m.id === themeId);
  const isDark = meta?.isDark ?? true;

  const value: AppThemeValue = {
    colors: THEME_COLORS[themeId],
    spacing: baseTheme.spacing,
    radius: baseTheme.radius,
    typography: baseTheme.typography,
    touch: baseTheme.touch,
    isDark,
    themeId,
    mode,
    setMode,
  };

  return (
    <AppThemeContext.Provider value={value}>
      {children}
    </AppThemeContext.Provider>
  );
};

// ─── Hook ─────────────────────────────────────────────────────────────────────

export const useAppTheme = (): AppThemeValue => useContext(AppThemeContext);
