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
  onLogProgress: () => void;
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

export const ProgressHabitCard = ({
  item,
  streak,
  onPress,
  onLogProgress,
  onLongPress,
}: Props) => {
  const t = useAppTheme();
  const value = item.progress?.currentValue ?? 0;
  const target = item.progress?.targetValue ?? 0;
  const progressUnit = item.progress?.unit ?? null;
  const ratio = item.progress?.progressPercentage != null
    ? Math.min(1, item.progress.progressPercentage / 100)
    : target > 0
      ? Math.min(1, value / target)
      : 0;
  const completed = item.isCompletedForCurrentPeriod;
  const execTime = formatExecTime(item.executionTime);
  const percentText = Math.round(ratio * 100);

  return (
    <AppCard
      onPress={onPress}
      onLongPress={onLongPress}
      accentColor={completed ? t.colors.accent : t.colors.accent + '55'}
      accentSide={true}
    >
      {/* Top row: icon + title + checkbox */}
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: completed
                ? t.colors.accentDim
                : t.colors.surfaceAlt,
              borderRadius: t.radius.md,
            },
          ]}
        >
          {renderHabitIcon(item.iconName, 22, completed ? t.colors.accent : item.iconColor || t.colors.text)}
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
              style={[styles.typePill, { backgroundColor: t.colors.accentDim }]}
            >
              <MaterialCommunityIcons
                name="chart-line"
                size={10}
                color={t.colors.accent}
              />
              <AppText size="micro" weight="medium" color={t.colors.accent}>
                Progress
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
          type="PROGRESS"
          onPress={onLogProgress}
        />
      </View>

      {/* Progress display */}
      <View style={[styles.progressSection, { marginTop: t.spacing.sm }]}>
        <View style={styles.valueRow}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', flex: 1 }}>
            <AppText
              size="subheading"
              weight="bold"
              color={completed ? t.colors.success : t.colors.accent}
            >
              {value.toLocaleString()}
              {progressUnit ? ` ${progressUnit}` : ''}
            </AppText>
            {target > 0 && (
              <AppText size="small" muted>
                {' / '}
                {target.toLocaleString()}
                {progressUnit ? ` ${progressUnit}` : ''}
              </AppText>
            )}
          </View>
          <View
            style={[
              styles.percentBadge,
              {
                backgroundColor: completed ? t.colors.successDim : t.colors.accentDim,
                borderRadius: t.radius.pill,
              },
            ]}
          >
            <AppText
              size="micro"
              weight="bold"
              color={completed ? t.colors.success : t.colors.accent}
            >
              {percentText}%
            </AppText>
          </View>
        </View>
        <AppProgressBar
          progress={ratio}
          height={6}
          color={completed ? t.colors.success : t.colors.accent}
        />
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
  valueRow: { flexDirection: 'row', alignItems: 'center' },
  percentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
});
