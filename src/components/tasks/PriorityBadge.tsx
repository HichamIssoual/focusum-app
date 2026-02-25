import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { theme, useAppTheme } from '@/theme';

const PRIORITY_LABELS: Record<number, string> = {
  1: 'P1',
  2: 'P2',
  3: 'P3',
  4: 'P4',
};

type Props = {
  priority: number;
};

export const PriorityBadge = ({ priority }: Props) => {
  const t = useAppTheme();
  const colorMap: Record<number, string> = {
    1: t.colors.danger,
    2: t.colors.warning,
    3: t.colors.accent,
    4: t.colors.textMuted,
  };
  const color = colorMap[priority] ?? colorMap[4];
  const label = PRIORITY_LABELS[priority] ?? PRIORITY_LABELS[4];
  return (
    <View style={[styles.badge, { backgroundColor: color + '33' }]}>
      <AppText style={[styles.label, { color }]}>{label}</AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.radius.pill,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
