import { StyleSheet, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { HabitCheckbox } from './HabitCheckbox';
import { WeeklyStreakBadge } from './WeeklyStreakBadge';
import { renderHabitIcon } from '@/utils/habitIcon';
import { HabitDueItem, HabitStreak } from '@/types';
import { useAppTheme } from '@/theme';

type Props = {
  item: HabitDueItem;
  streak?: HabitStreak;
  onPress: () => void;
  onToggle: () => void;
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

export const SimpleHabitCard = ({
  item,
  streak,
  onPress,
  onToggle,
  onLongPress,
}: Props) => {
  const t = useAppTheme();
  const completed = item.isCompletedForCurrentPeriod;
  const execTime = formatExecTime(item.executionTime);

  return (
    <AppCard
      onPress={onPress}
      onLongPress={onLongPress}
      accentColor={completed ? t.colors.success : t.colors.success + '55'}
      accentSide={true}
    >
      <View style={styles.row}>
        {/* Icon */}
        <View
          style={[
            styles.iconBox,
            {
              backgroundColor: completed
                ? t.colors.successDim
                : t.colors.surfaceAlt,
              borderRadius: t.radius.md,
            },
          ]}
        >
          {renderHabitIcon(item.iconName, 22, completed ? t.colors.success : item.iconColor || t.colors.text)}
        </View>

        {/* Body */}
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <AppText
              weight="semibold"
              numberOfLines={1}
              style={{
                flex: 1,
                textDecorationLine: completed ? 'line-through' : 'none',
                opacity: completed ? 0.6 : 1,
              }}
            >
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
              style={[
                styles.typePill,
                { backgroundColor: t.colors.successDim },
              ]}
            >
              <MaterialCommunityIcons
                name="check-circle-outline"
                size={10}
                color={t.colors.success}
              />
              <AppText size="micro" weight="medium" color={t.colors.success}>
                Simple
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

        {/* Checkbox */}
        <HabitCheckbox
          completed={completed}
          type="SIMPLE"
          onPress={onToggle}
        />
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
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
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
});
