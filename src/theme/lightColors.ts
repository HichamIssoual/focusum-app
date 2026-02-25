// ─────────────────────────────────────────────────────────────
//  Light theme tokens  –  mirrors dark theme structure exactly
// ─────────────────────────────────────────────────────────────

import { theme as darkTheme } from './colors';

export const lightTheme = {
  colors: {
    // Backgrounds
    background: '#FFFFFF',
    surface: '#F8F9FB',
    surfaceAlt: '#F0F2F5',
    surfaceHigh: '#E8EAED',

    // Text
    text: '#111318',
    textMuted: '#6B7280',
    textSubtle: '#9CA3AF',

    // Accent (indigo – same hue, slightly boosted for light backgrounds)
    accent: '#4F46E5',       // indigo600
    accentSoft: '#4338CA',   // indigo700
    accentDim: '#6366F122',

    // Semantic – slightly darker shades for adequate light-bg contrast
    success: '#16A34A',
    successDim: '#16A34A18',
    warning: '#D97706',
    warningDim: '#D9770618',
    danger: '#DC2626',
    dangerDim: '#DC262618',
    purple: '#7C3AED',
    purpleDim: '#7C3AED18',

    // UI chrome
    border: 'rgba(0,0,0,0.08)',
    borderStrong: 'rgba(0,0,0,0.16)',
    overlay: 'rgba(0,0,0,0.45)',
  },

  // These are identical to dark – only colors change between modes
  spacing: darkTheme.spacing,
  radius: darkTheme.radius,
  typography: darkTheme.typography,
  touch: darkTheme.touch,
} as const;
