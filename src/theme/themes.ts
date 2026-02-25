// ─────────────────────────────────────────────────────────────
//  Multi-theme palette definitions
//
//  Each theme defines a semantic `colors` object with the same
//  keys.  Shared structural tokens (spacing, radius, typography,
//  touch) are inherited from the base theme and never change.
// ─────────────────────────────────────────────────────────────

import { theme as baseTheme } from './colors';

// ─── Theme IDs ────────────────────────────────────────────────────────────────

export const THEME_IDS = [
  'dark',
  'light',
  'solarizedLight',
  'solarizedDark',
  'midnightBlue',
  'pastel',
  'forestDark',
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

// ─── Metadata for each theme (used in the settings picker) ────────────────────

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  icon: string;
  /** True if the theme has a dark-overall appearance */
  isDark: boolean;
  /** Preview colours shown in the palette-dot picker */
  preview: { bg: string; accent: string };
}

export const THEME_META: ThemeMeta[] = [
  { id: 'light', label: 'Light', icon: 'weather-sunny', isDark: false, preview: { bg: '#F9FAFB', accent: '#8B5CF6' } },
  { id: 'dark', label: 'Dark', icon: 'weather-night', isDark: true, preview: { bg: '#0F1115', accent: '#8B5CF6' } },
  { id: 'solarizedLight', label: 'Solarized', icon: 'white-balance-sunny', isDark: false, preview: { bg: '#FDF6E3', accent: '#B58900' } },
  { id: 'solarizedDark', label: 'Sol Dark', icon: 'brightness-4', isDark: true, preview: { bg: '#002B36', accent: '#B58900' } },
  { id: 'midnightBlue', label: 'Midnight', icon: 'moon-waxing-crescent', isDark: true, preview: { bg: '#0A1F44', accent: '#FF6B6B' } },
  { id: 'pastel', label: 'Pastel', icon: 'flower-tulip-outline', isDark: false, preview: { bg: '#FFF5F7', accent: '#F472B6' } },
  { id: 'forestDark', label: 'Forest', icon: 'pine-tree', isDark: true, preview: { bg: '#0B1E1E', accent: '#4ADE80' } },
];

// ─── Color shape — matches the existing semantic structure ────────────────────

/** Every key from the base theme's `colors`, but widened to `string`. */
export type SemanticColors = { [K in keyof typeof baseTheme.colors]: string };

// ─── Dark (original) ──────────────────────────────────────────────────────────

const darkColors: SemanticColors = {
  background: '#0F1115',
  surface: '#171A21',
  surfaceAlt: '#1F2430',
  surfaceHigh: '#252B38',

  text: '#FFFFFF',
  textMuted: '#9CA3AF',
  textSubtle: '#6B7280',

  accent: '#8B5CF6',
  accentSoft: '#A78BFA',
  accentDim: '#7C3AED55',

  success: '#22C55E',
  successDim: '#22C55E22',
  warning: '#F59E0B',
  warningDim: '#F59E0B22',
  danger: '#EF4444',
  dangerDim: '#EF444422',
  purple: '#8B5CF6',
  purpleDim: '#8B5CF622',

  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.16)',
  overlay: 'rgba(0,0,0,0.6)',
};

// ─── Light ────────────────────────────────────────────────────────────────────

const lightColors: SemanticColors = {
  background: '#F9FAFB',
  surface: '#FFFFFF',
  surfaceAlt: '#F3F4F6',
  surfaceHigh: '#E5E7EB',

  text: '#111827',
  textMuted: '#6B7280',
  textSubtle: '#9CA3AF',

  accent: '#8B5CF6',
  accentSoft: '#7C3AED',
  accentDim: '#8B5CF622',

  success: '#16A34A',
  successDim: '#16A34A18',
  warning: '#D97706',
  warningDim: '#D9770618',
  danger: '#DC2626',
  dangerDim: '#DC262618',
  purple: '#7C3AED',
  purpleDim: '#7C3AED18',

  border: 'rgba(0,0,0,0.08)',
  borderStrong: 'rgba(0,0,0,0.16)',
  overlay: 'rgba(0,0,0,0.45)',
};

// ─── Solarized Light ──────────────────────────────────────────────────────────

const solarizedLightColors: SemanticColors = {
  background: '#FDF6E3',
  surface: '#EEE8D5',
  surfaceAlt: '#E8E1CC',
  surfaceHigh: '#DDD6C1',

  text: '#657B83',
  textMuted: '#93A1A1',
  textSubtle: '#93A1A1',

  accent: '#B58900',
  accentSoft: '#CB4B16',
  accentDim: '#B5890022',

  success: '#859900',
  successDim: '#85990018',
  warning: '#CB4B16',
  warningDim: '#CB4B1618',
  danger: '#DC322F',
  dangerDim: '#DC322F18',
  purple: '#6C71C4',
  purpleDim: '#6C71C418',

  border: 'rgba(0,0,0,0.08)',
  borderStrong: 'rgba(0,0,0,0.14)',
  overlay: 'rgba(0,0,0,0.35)',
};

// ─── Solarized Dark ──────────────────────────────────────────────────────────

const solarizedDarkColors: SemanticColors = {
  background: '#002B36',
  surface: '#073642',
  surfaceAlt: '#0D3F4A',
  surfaceHigh: '#144852',

  text: '#839496',
  textMuted: '#93A1A1',
  textSubtle: '#586E75',

  accent: '#B58900',
  accentSoft: '#CB4B16',
  accentDim: '#B5890044',

  success: '#859900',
  successDim: '#85990022',
  warning: '#CB4B16',
  warningDim: '#CB4B1622',
  danger: '#DC322F',
  dangerDim: '#DC322F22',
  purple: '#6C71C4',
  purpleDim: '#6C71C422',

  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.14)',
  overlay: 'rgba(0,0,0,0.55)',
};

// ─── Midnight Blue ───────────────────────────────────────────────────────────

const midnightBlueColors: SemanticColors = {
  background: '#0A1F44',
  surface: '#1B2E5B',
  surfaceAlt: '#243B6E',
  surfaceHigh: '#2E4880',

  text: '#E0E6F1',
  textMuted: '#A0B0D0',
  textSubtle: '#7A8FB8',

  accent: '#FF6B6B',
  accentSoft: '#FF9999',
  accentDim: '#FF6B6B44',

  success: '#22C55E',
  successDim: '#22C55E22',
  warning: '#FBBF24',
  warningDim: '#FBBF2422',
  danger: '#EF4444',
  dangerDim: '#EF444422',
  purple: '#A78BFA',
  purpleDim: '#A78BFA22',

  border: 'rgba(255,255,255,0.08)',
  borderStrong: 'rgba(255,255,255,0.16)',
  overlay: 'rgba(0,0,0,0.6)',
};

// ─── Pastel ──────────────────────────────────────────────────────────────────

const pastelColors: SemanticColors = {
  background: '#FFF5F7',
  surface: '#FFFFFF',
  surfaceAlt: '#FEE2E8',
  surfaceHigh: '#FBD5DE',

  text: '#3B3B3B',
  textMuted: '#A3A3A3',
  textSubtle: '#C0C0C0',

  accent: '#F472B6',
  accentSoft: '#F9A8D4',
  accentDim: '#F472B622',

  success: '#34D399',
  successDim: '#34D39918',
  warning: '#FBBF24',
  warningDim: '#FBBF2418',
  danger: '#F87171',
  dangerDim: '#F8717118',
  purple: '#A78BFA',
  purpleDim: '#A78BFA18',

  border: 'rgba(0,0,0,0.06)',
  borderStrong: 'rgba(0,0,0,0.12)',
  overlay: 'rgba(0,0,0,0.35)',
};

// ─── Forest Dark ─────────────────────────────────────────────────────────────

const forestDarkColors: SemanticColors = {
  background: '#0B1E1E',
  surface: '#122A27',
  surfaceAlt: '#1A3633',
  surfaceHigh: '#224240',

  text: '#D1EDEA',
  textMuted: '#88C0A8',
  textSubtle: '#5E9E85',

  accent: '#4ADE80',
  accentSoft: '#86EFAC',
  accentDim: '#4ADE8044',

  success: '#4ADE80',
  successDim: '#4ADE8022',
  warning: '#FBBF24',
  warningDim: '#FBBF2422',
  danger: '#F87171',
  dangerDim: '#F8717122',
  purple: '#A78BFA',
  purpleDim: '#A78BFA22',

  border: 'rgba(255,255,255,0.06)',
  borderStrong: 'rgba(255,255,255,0.14)',
  overlay: 'rgba(0,0,0,0.55)',
};

// ─── Registry ────────────────────────────────────────────────────────────────

export const THEME_COLORS: Record<ThemeId, SemanticColors> = {
  dark: darkColors,
  light: lightColors,
  solarizedLight: solarizedLightColors,
  solarizedDark: solarizedDarkColors,
  midnightBlue: midnightBlueColors,
  pastel: pastelColors,
  forestDark: forestDarkColors,
};
