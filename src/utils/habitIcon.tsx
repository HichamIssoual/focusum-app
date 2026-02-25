import React from 'react';
import { Text } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

// ── Default icon when none is set ────────────────────────────────────────────
export const DEFAULT_HABIT_ICON = 'checkbox-marked-circle-outline';

// ── Known icon names (subset used by the picker) ─────────────────────────────
// We keep a set for fast validation; if the name is here, render as MCIcon.
// Anything else (emoji strings, unknown names) falls back to text rendering.
const KNOWN_ICONS = new Set<string>([
  // Fitness
  'run', 'dumbbell', 'bike', 'swim', 'walk', 'weight-lifter',
  'tennis', 'basketball', 'soccer', 'hiking', 'ski', 'karate',
  'rowing', 'rugby', 'handball', 'fencing',
  // Health
  'heart-pulse', 'sleep', 'water', 'food-apple', 'pill',
  'leaf', 'flower', 'emoticon-happy-outline', 'face-woman-shimmer',
  'toothbrush', 'medical-bag', 'needle', 'lungs', 'eye',
  // Productivity
  'briefcase', 'laptop', 'book-open-variant', 'pencil', 'lightbulb-outline',
  'target', 'clipboard-check-outline', 'calendar-check', 'clock-outline',
  'file-document-outline', 'notebook', 'chart-line', 'cog-outline',
  'rocket-launch', 'flash', 'trending-up', 'flag-checkered',
  // Lifestyle
  'music', 'camera', 'palette', 'home', 'dog', 'coffee', 'shopping',
  'silverware-fork-knife', 'car', 'airplane', 'beach', 'bed',
  'glass-cocktail', 'movie-open', 'gamepad-variant', 'headphones',
  // Education
  'school', 'book', 'calculator', 'translate', 'brain', 'atom',
  'microscope', 'test-tube', 'flask', 'pen', 'library',
  'alphabetical-variant',
  // Social
  'account-group', 'phone', 'email', 'chat', 'hand-heart', 'handshake',
  'gift', 'human-greeting', 'forum', 'earth',
  // Spiritual / Wellness
  'church', 'star-outline',
  'weather-sunny', 'white-balance-sunny',
  // General
  'check-circle-outline', 'checkbox-marked-circle-outline',
  'plus-circle-outline', 'star', 'heart', 'fire',
  'shield-check', 'trophy', 'timer-outline', 'repeat',
  'arrow-expand-horizontal', 'view-grid-outline',
  'progress-check', 'chart-bar', 'format-list-checks',
]);

/**
 * Returns true if the icon is a known MaterialCommunityIcons name.
 * Strings with non-ASCII (emojis) always return false.
 */
export function isValidIconName(name: string): boolean {
  if (!name || /[^\x20-\x7E]/.test(name)) return false;
  return KNOWN_ICONS.has(name);
}

/**
 * Render a habit icon — either as a MaterialCommunityIcons component
 * or as plain text (for legacy emoji icons).
 */
export function renderHabitIcon(
  iconName: string | undefined | null,
  size: number,
  color: string,
): React.ReactNode {
  const name = iconName || DEFAULT_HABIT_ICON;

  if (isValidIconName(name)) {
    return (
      <MaterialCommunityIcons
        name={name as any}
        size={size}
        color={color}
      />
    );
  }

  // Fallback: render as text (emoji or unknown string)
  return <Text style={{ fontSize: size * 0.85, lineHeight: size * 1.1 }}>{name}</Text>;
}
