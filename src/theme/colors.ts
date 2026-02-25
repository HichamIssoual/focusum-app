// ─────────────────────────────────────────────────────────────
//  Design tokens  –  Focusum dark-first design system
// ─────────────────────────────────────────────────────────────

export const palette = {
  // ── Backgrounds ──────────────────────────────────────────
  bg100: '#0F1115',
  bg200: '#171A21',
  bg300: '#1F2430',
  bg400: '#252B38',

  // ── Indigo / accent scale ─────────────────────────────────
  indigo300: '#A5B4FC',
  indigo400: '#818CF8',
  indigo500: '#6366F1',
  indigo600: '#4F46E5',
  indigo700: '#4338CA',

  // ── Semantic colours ─────────────────────────────────────
  green500: '#22C55E',
  green600: '#16A34A',
  amber500: '#F59E0B',
  amber600: '#D97706',
  red400: '#F87171',
  red500: '#EF4444',
  red600: '#DC2626',
  violet500: '#8B5CF6',

  // ── Neutral text ─────────────────────────────────────────
  white: '#FFFFFF',
  gray100: '#F3F4F6',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',

  // ── Legacy compat aliases (keep old consumers compiling) ──
  slate900: '#0F1115',
  slate800: '#171A21',
  slate700: '#1F2430',
  slate500: '#374151',
  slate300: '#9CA3AF',
  slate100: '#D1D5DB',
  accent: '#6366F1',
  accentSoft: '#A5B4FC',
  success: '#22C55E',
  warning: '#F59E0B',
  danger: '#EF4444',
  purple: '#8B5CF6',
} as const;

// ─── Main theme object ────────────────────────────────────────

export const theme = {
  colors: {
    // Backgrounds
    background: palette.bg100,
    surface: palette.bg200,
    surfaceAlt: palette.bg300,
    surfaceHigh: palette.bg400,

    // Text
    text: palette.white,
    textMuted: palette.gray400,
    textSubtle: palette.gray500,

    // Accent (indigo)
    accent: palette.indigo500,
    accentSoft: palette.indigo300,
    accentDim: palette.indigo700 + '55',

    // Semantic
    success: palette.green500,
    successDim: palette.green500 + '22',
    warning: palette.amber500,
    warningDim: palette.amber500 + '22',
    danger: palette.red500,
    dangerDim: palette.red500 + '22',
    purple: palette.violet500,
    purpleDim: palette.violet500 + '22',

    // UI chrome
    border: 'rgba(255,255,255,0.08)',
    borderStrong: 'rgba(255,255,255,0.16)',
    overlay: 'rgba(0,0,0,0.6)',
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },

  radius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    pill: 999,
  },

  typography: {
    metric: 36,
    heading: 24,
    subheading: 18,
    body: 15,
    small: 13,
    micro: 11,
  },

  touch: {
    min: 44,
  },
} as const;

export type Theme = typeof theme;
export type ThemeColor = keyof typeof theme.colors;
