import { View, StyleSheet, TouchableOpacity } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { PriorityBadge } from './PriorityBadge';
import { Task } from '@/types';
import { formatDate } from '@/utils/date';
import { useAppTheme } from '@/theme';

interface Props {
  task: Task;
  onPress?: () => void;
  onToggle?: () => void;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  projectColor?: string;
}

export const TaskRow = ({
  task,
  onPress,
  onToggle,
  selectable,
  selected,
  onSelect,
  projectColor,
}: Props) => {
  const t = useAppTheme();
  return (
    <AppCard
      onPress={selectable ? onSelect : onPress}
      accentColor={projectColor}
      accentSide={!!projectColor}
      style={{ paddingVertical: t.spacing.sm + 2 }}
    >
      <View style={styles.row}>
        {!selectable ? (
          <TouchableOpacity
            onPress={onToggle}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[styles.check, { minWidth: t.touch.min, minHeight: t.touch.min }]}
          >
            <MaterialCommunityIcons
              name={task.isCompleted ? 'check-circle' : 'circle-outline'}
              size={22}
              color={task.isCompleted ? t.colors.success : t.colors.borderStrong}
            />
          </TouchableOpacity>
        ) : (
          <MaterialCommunityIcons
            name={selected ? 'checkbox-marked-circle' : 'checkbox-blank-circle-outline'}
            size={22}
            color={selected ? t.colors.accent : t.colors.borderStrong}
          />
        )}
        <View style={styles.body}>
          <AppText
            weight="medium"
            numberOfLines={1}
            color={task.isCompleted ? t.colors.textSubtle : t.colors.text}
            style={task.isCompleted ? styles.strikethrough : undefined}
          >
            {task.title}
          </AppText>
          <View style={styles.meta}>
            <PriorityBadge priority={task.priority} />
            {task.dueDate && (
              <AppText size="micro" color={t.colors.textMuted}>{formatDate(task.dueDate)}</AppText>
            )}
            {task.recurrenceRule && (
              <MaterialCommunityIcons name="repeat" size={12} color={t.colors.textSubtle} />
            )}
            {task.estimatedPomodoros != null && task.estimatedPomodoros > 0 && (
              <View style={styles.pomRow}>
                <MaterialCommunityIcons name="timer-outline" size={12} color={t.colors.textSubtle} />
                <AppText size="micro" subtle>{task.estimatedPomodoros}</AppText>
              </View>
            )}
          </View>
        </View>
        {!selectable && (
          <MaterialCommunityIcons name="chevron-right" size={18} color={t.colors.textSubtle} />
        )}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  check: { alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  strikethrough: { textDecorationLine: 'line-through' },
  pomRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
