/**
 * Shared constants — mirrors backend/src/config/constants.js where needed.
 */

/** The 8 icon colors accepted by the backend. */
export const ALLOWED_ICON_COLORS = [
  '#6366F1', // indigo (primary)
  '#EC4899', // pink
  '#F59E0B', // amber
  '#10B981', // emerald
  '#3B82F6', // blue
  '#EF4444', // red
  '#8B5CF6', // violet
  '#14B8A6', // teal
] as const;

export type AllowedIconColor = (typeof ALLOWED_ICON_COLORS)[number];

export const DEFAULT_ICON_COLOR = '#6366F1';
