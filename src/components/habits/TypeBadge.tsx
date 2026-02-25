import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { HabitType } from '@/types';
import { useAppTheme } from '@/theme';

type Props = { type: HabitType };

const LABEL: Record<HabitType, string> = {
  SIMPLE: 'Simple',
  PROGRESS: 'Progress',
  ELASTIC: 'Elastic',
};

export const TypeBadge = ({ type }: Props) => {
  const t = useAppTheme();
  const badgeColors: Record<HabitType, string> = {
    SIMPLE: t.colors.success,
    PROGRESS: t.colors.accent,
    ELASTIC: t.colors.purple,
  };
  const color = badgeColors[type];
  return (
    <View style={[styles.badge, { backgroundColor: color + '33' }]}>
      <AppText size="small" weight="medium" style={{ color }}>
        {LABEL[type]}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
});
