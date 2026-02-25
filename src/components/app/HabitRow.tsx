import { View, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { AppProgressBar } from '@/components/ui/AppProgressBar';
import { TypeBadge } from './TypeBadge';
import { Habit, HabitDueItem } from '@/types';
import { useAppTheme } from '@/theme';

interface Props {
  item: Habit | HabitDueItem;
  onPress?: () => void;
  isDueItem?: boolean;
}

const FREQ_LABEL: Record<string, string> = {
  DAILY: 'Daily', WEEKLY: 'Weekly', MONTHLY: 'Monthly',
  CUSTOM_INTERVAL: 'Interval', SPECIFIC_DAYS: 'Specific days', TIMES_PER_PERIOD: 'Times / period',
};

export const HabitRow = ({ item, onPress, isDueItem }: Props) => {
  const t = useAppTheme();
  const isDue = isDueItem && 'completedToday' in item;
  const progress =
    isDue && 'targetValue' in item && (item as any).targetValue
      ? Math.min(1, (('value' in item ? (item as any).value : 0) || 0) / (item as any).targetValue)
      : undefined;

  return (
    <AppCard onPress={onPress} style={styles.card}>
      <View
        style={[
          styles.iconContainer,
          { borderRadius: t.radius.sm, backgroundColor: t.colors.accentDim },
        ]}
      >
        <MaterialCommunityIcons
          name={(('icon' in item ? (item as any).icon : undefined) || 'check-circle-outline') as any}
          size={20}
          color={t.colors.accentSoft}
        />
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <AppText weight="medium" style={styles.title} numberOfLines={1}>{item.title}</AppText>
          <TypeBadge type={item.type} />
        </View>
        <AppText size="small" muted>{FREQ_LABEL[item.frequency] ?? item.frequency}</AppText>
        {progress !== undefined && (
          <AppProgressBar progress={progress} color={t.colors.success} height={3} />
        )}
      </View>
      {isDue && 'completedToday' in item && (
        <MaterialCommunityIcons
          name={(item as any).completedToday ? 'check-circle' : 'circle-outline'}
          size={22}
          color={(item as any).completedToday ? t.colors.success : t.colors.borderStrong}
        />
      )}
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconContainer: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  title: { flex: 1 },
});
