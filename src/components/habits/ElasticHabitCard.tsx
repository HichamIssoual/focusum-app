import { StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { AppProgressBar } from '@/components/ui/AppProgressBar';
import { HabitCheckbox } from './HabitCheckbox';
import { WeeklyStreakBadge } from './WeeklyStreakBadge';
import { renderHabitIcon } from '@/utils/habitIcon';
import { HabitDueItem, HabitStreak } from '@/types';
import { useAppTheme } from '@/theme';

type Props = {
  item: HabitDueItem;
  streak?: HabitStreak;
  onPress: () => void;
  onLogPerformance: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onLongPress?: () => void;
};

const formatExecTime = (iso?: string | null): string | null => {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
  } catch {
    return null;
  }
};

export const ElasticHabitCard = ({
  item,
  streak,
  onPress,
  onLogPerformance,
  onLongPress,
}: Props) => {
  const t = useAppTheme();
  const value = item.progress?.currentValue ?? 0;
  const target = item.progress?.targetValue ?? 0;
  const ratio = item.progress?.progressPercentage != null
    ? Math.min(1, item.progress.progressPercentage / 100)
    : target > 0
      ? Math.min(1, value / target)
      : 0;
  const completed = item.isCompletedForCurrentPeriod;
  const execTime = formatExecTime(item.executionTime);

  return (
    <AppCard
      onPress={onPress}
      onLongPress={onLongPress}
      accentColor={completed ? t.colors.purple : t.colors.purple + '55'}
      accentSide={true}
    >
      {/* Top row: icon + title + checkbox */}
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: completed
                ? `${t.colors.purple}22`
                : t.colors.surfaceAlt,
              borderRadius: t.radius.md,
            },
          ]}
        >
          {renderHabitIcon(item.iconName, 22, completed ? t.colors.purple : item.iconColor || t.colors.text)}
        </View>
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <AppText weight="semibold" numberOfLines={1} style={{ flex: 1 }}>
              {item.title}
            </AppText>
            {streak && (
              <WeeklyStreakBadge
                currentStreak={streak.currentStreak}
                isCompletedToday={completed}
              />
            )}
          </View>
          <View style={styles.meta}>
            <View
              style={[styles.typePill, { backgroundColor: t.colors.purpleDim }]}
            >
              <MaterialCommunityIcons
                name="arrow-expand-horizontal"
                size={10}
                color={t.colors.purple}
              />
              <AppText size="micro" weight="medium" color={t.colors.purple}>
                Elastic
              </AppText>
            </View>
            <AppText size="small" muted style={{ textTransform: 'capitalize' }}>
              {item.frequency.replace(/_/g, ' ').toLowerCase()}
            </AppText>
            {execTime && (
              <View style={styles.timeRow}>
                <MaterialCommunityIcons
                  name="clock-outline"
                  size={12}
                  color={t.colors.textSubtle}
                />
                <AppText size="micro" muted>
                  {execTime}
                </AppText>
              </View>
            )}
          </View>
        </View>
        <HabitCheckbox
          completed={completed}
          type="ELASTIC"
          onPress={onLogPerformance}
        />
      </View>

      {/* Progress / Logged section */}
      <View style={[styles.progressSection, { marginTop: t.spacing.sm }]}>
        {completed ? (
          <View
            style={[
              styles.loggedRow,
              { backgroundColor: t.colors.purpleDim, borderRadius: t.radius.md },
            ]}
          >
            <MaterialCommunityIcons
              name="check-decagram"
              size={16}
              color={t.colors.purple}
            />
            <AppText size="small" weight="semibold" color={t.colors.purple}>
              Logged today
            </AppText>
          </View>
        ) : (
          <>
            <View style={styles.valueRow}>
              <AppText size="small" weight="medium" color={t.colors.purple}>
                {target > 0
                  ? `${value} / ${target}${item.progress?.unit ? ` ${item.progress.unit}` : ' pts'}`
                  : 'Not logged yet'}
              </AppText>
            </View>
            <AppProgressBar
              progress={ratio}
              height={5}
              color={t.colors.purple}
            />
          </>
        )}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconBox: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  progressSection: { gap: 6 },
  valueRow: { flexDirection: 'row', alignItems: 'baseline' },
  loggedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
});
