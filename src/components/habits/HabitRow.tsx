import { StyleSheet, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { Habit, HabitDueItem } from '@/types';
import { TypeBadge } from './TypeBadge';
import { renderHabitIcon } from '@/utils/habitIcon';
import { useAppTheme } from '@/theme';

type Props = {
  item: Habit | HabitDueItem;
  onPress: () => void;
  isDueItem?: boolean;
};

const isDue = (item: Habit | HabitDueItem): item is HabitDueItem =>
  'isCompletedForCurrentPeriod' in item;

export const HabitRow = ({ item, onPress }: Props) => {
  const t = useAppTheme();
  const due = isDue(item) ? item : null;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <AppCard>
        <View style={styles.card}>
          <View style={[styles.iconContainer, { backgroundColor: t.colors.surfaceAlt, borderRadius: t.radius.sm }]}>
            {renderHabitIcon('iconName' in item ? item.iconName : 'check-circle-outline', 18, 'iconColor' in item ? item.iconColor : t.colors.text)}
          </View>
          <View style={styles.body}>
            <AppText weight="medium" numberOfLines={1}>
              {item.title}
            </AppText>
            <View style={styles.meta}>
              <TypeBadge type={item.type} />
              <AppText muted size="small" style={styles.freq}>
                {item.frequency.replace(/_/g, ' ').toLowerCase()}
              </AppText>
            </View>
            {due?.progress && (
              <View style={[styles.progressBar, { backgroundColor: t.colors.surfaceAlt }]}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      backgroundColor: t.colors.accent,
                      width: `${Math.min(
                        100,
                        due.progress.targetValue
                          ? Math.round((due.progress.currentValue / due.progress.targetValue) * 100)
                          : 0,
                      )}%`,
                    },
                  ]}
                />
              </View>
            )}
          </View>
          {due != null && (
            <MaterialCommunityIcons
              name={due.isCompletedForCurrentPeriod ? 'check-circle' : 'circle-outline'}
              size={22}
              color={
                due.isCompletedForCurrentPeriod
                  ? t.colors.success
                  : t.colors.textMuted
              }
            />
          )}
        </View>
      </AppCard>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconContainer: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  body: { flex: 1, gap: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  freq: { textTransform: 'capitalize' },
  progressBar: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 2,
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
});
