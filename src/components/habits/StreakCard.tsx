import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { HabitStreak } from '@/types';
import { useAppTheme } from '@/theme';

type Props = { streak: HabitStreak };

export const StreakCard = ({ streak }: Props) => {
  const t = useAppTheme();
  return (
    <AppCard padded>
      <View style={styles.card}>
        <StatBox
        value={streak.currentStreak}
        label="Current streak"
        color={t.colors.accent}
      />
      <View style={[styles.divider, { backgroundColor: t.colors.border }]} />
      <StatBox
        value={streak.longestStreak}
        label="Longest streak"
        color={t.colors.success}
      />
      </View>
    </AppCard>
  );
};

const StatBox = ({
  value,
  label,
  color,
}: {
  value: number;
  label: string;
  color: string;
}) => (
  <View style={styles.stat}>
    <AppText size="heading" weight="bold" style={{ color }}>
      {value}
    </AppText>
    <AppText muted size="small">
      {label}
    </AppText>
  </View>
);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  stat: { alignItems: 'center', gap: 4 },
  divider: {
    width: 1,
    height: 40,
  },
});
