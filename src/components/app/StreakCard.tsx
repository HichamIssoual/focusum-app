import { View, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { HabitStreak } from '@/types';
import { useAppTheme } from '@/theme';

interface Props { streak: HabitStreak; }

export const StreakCard = ({ streak }: Props) => {
  const t = useAppTheme();
  return (
    <AppCard elevated style={styles.card}>
      <View style={styles.item}>
        <MaterialCommunityIcons name="fire" size={24} color={t.colors.warning} />
        <AppText size="metric" weight="bold" color={t.colors.warning} mono>
          {streak.currentStreak}
        </AppText>
        <AppText size="small" muted>Current streak</AppText>
      </View>
      <View style={[styles.divider, { backgroundColor: t.colors.border }]} />
      <View style={styles.item}>
        <MaterialCommunityIcons name="trophy-outline" size={24} color={t.colors.accent} />
        <AppText size="metric" weight="bold" color={t.colors.accent} mono>
          {streak.longestStreak}
        </AppText>
        <AppText size="small" muted>Best streak</AppText>
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 16 },
  item: { flex: 1, alignItems: 'center', gap: 4 },
  divider: { width: 1, marginVertical: 8 },
});
