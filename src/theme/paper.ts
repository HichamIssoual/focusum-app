import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import { palette } from './colors';
import type { SemanticColors } from './themes';

// ─── Dynamic paper theme builder ──────────────────────────────────────────────

/**
 * Build a react-native-paper MD3 theme from any semantic colour set.
 * Call once per theme change and memoize in the provider.
 */
export function buildPaperTheme(colors: SemanticColors, isDark: boolean) {
  const base = isDark ? MD3DarkTheme : MD3LightTheme;
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.accent,
      primaryContainer: colors.accentDim,
      onPrimary: isDark ? '#FFFFFF' : '#FFFFFF',
      onPrimaryContainer: colors.accentSoft,
      secondary: colors.accentSoft,
      secondaryContainer: colors.accentDim,
      onSecondary: isDark ? '#FFFFFF' : '#FFFFFF',
      surface: colors.surface,
      surfaceVariant: colors.surfaceAlt,
      onSurface: colors.text,
      onSurfaceVariant: colors.textMuted,
      background: colors.background,
      onBackground: colors.text,
      error: colors.danger,
      errorContainer: colors.dangerDim,
      onError: '#FFFFFF',
      outline: colors.border,
      outlineVariant: colors.borderStrong,
      ...(isDark
        ? {
            elevation: {
              level0: 'transparent',
              level1: colors.surface,
              level2: colors.surfaceAlt,
              level3: colors.surfaceHigh,
              level4: colors.surfaceHigh,
              level5: colors.surfaceHigh,
            },
          }
        : {}),
    },
  };
}

// ─── Legacy pre-built themes (keep old imports compiling) ─────────────────────

export const paperTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: palette.indigo500,
    primaryContainer: palette.indigo700,
    onPrimary: palette.white,
    onPrimaryContainer: palette.indigo300,
    secondary: palette.indigo400,
    secondaryContainer: palette.indigo700,
    onSecondary: palette.white,
    surface: palette.bg200,
    surfaceVariant: palette.bg300,
    onSurface: palette.white,
    onSurfaceVariant: palette.gray400,
    background: palette.bg100,
    onBackground: palette.white,
    error: palette.red500,
    errorContainer: palette.red600 + '33',
    onError: palette.white,
    outline: 'rgba(255,255,255,0.08)',
    outlineVariant: 'rgba(255,255,255,0.16)',
    elevation: {
      level0: 'transparent',
      level1: palette.bg200,
      level2: palette.bg300,
      level3: palette.bg400,
      level4: palette.bg400,
      level5: palette.bg400,
    },
  },
};

export const lightPaperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#4F46E5',
    primaryContainer: '#E0E7FF',
    onPrimary: '#FFFFFF',
    onPrimaryContainer: '#3730A3',
    secondary: '#6366F1',
    secondaryContainer: '#E0E7FF',
    onSecondary: '#FFFFFF',
    surface: '#F8F9FB',
    surfaceVariant: '#F0F2F5',
    onSurface: '#111318',
    onSurfaceVariant: '#6B7280',
    background: '#FFFFFF',
    onBackground: '#111318',
    error: '#DC2626',
    errorContainer: '#FEE2E2',
    onError: '#FFFFFF',
    outline: 'rgba(0,0,0,0.08)',
    outlineVariant: 'rgba(0,0,0,0.16)',
  },
};
