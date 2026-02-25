import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { PriorityBadge } from './PriorityBadge';
import { Task } from '@/types';
import { formatDate } from '@/utils/date';
import { theme, useAppTheme } from '@/theme';

type Props = {
  task: Task;
  onPress: () => void;
  onToggle: () => void;
  /** Whether this row is in multi-select mode */
  selectable?: boolean;
  selected?: boolean;
  onSelect?: () => void;
};

export const TaskRow = ({
  task,
  onPress,
  onToggle,
  selectable = false,
  selected = false,
  onSelect,
}: Props) => {
  const t = useAppTheme();
  return (
    <TouchableOpacity
      onPress={selectable ? onSelect : onPress}
      onLongPress={selectable ? undefined : onSelect}
      activeOpacity={0.7}
    >
      <Card style={styles.card}>
        {/* Selection indicator */}
        {selectable && (
          <TouchableOpacity style={styles.selectBox} onPress={onSelect}>
            <Ionicons
              name={selected ? 'checkbox' : 'square-outline'}
              size={22}
              color={selected ? t.colors.accent : t.colors.textMuted}
            />
          </TouchableOpacity>
        )}

        {/* Completion toggle */}
        <TouchableOpacity style={styles.checkBox} onPress={onToggle}>
          <Ionicons
            name={task.isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
            size={22}
            color={task.isCompleted ? t.colors.success : t.colors.textMuted}
          />
        </TouchableOpacity>

        {/* Content */}
        <View style={styles.content}>
          <AppText
            weight="medium"
            style={task.isCompleted ? { color: t.colors.textMuted, textDecorationLine: 'line-through' } : undefined}
            numberOfLines={1}
          >
            {task.title}
          </AppText>
          <View style={styles.meta}>
            <PriorityBadge priority={task.priority} />

            {task.dueDate && (
              <AppText muted style={styles.metaText}>
                {formatDate(task.dueDate, '')}
              </AppText>
            )}

            {task.project && (
              <View style={[styles.projectDot, { backgroundColor: task.project.color }]} />
            )}

            {task.labels && task.labels.length > 0 && (
              <View style={styles.labelsRow}>
                {task.labels.slice(0, 3).map((l, i) => (
                  <View key={l.id ?? `label-dot-${i}`} style={[styles.labelDot, { backgroundColor: l.color }]} />
                ))}
              </View>
            )}

            {Boolean(task.subtaskCount) && (
              <AppText muted style={styles.metaText}>
                {task.subtaskCount} sub
              </AppText>
            )}

            {task.recurrenceRule && (
              <Ionicons name="repeat-outline" size={12} color={t.colors.textMuted} />
            )}
          </View>
        </View>

        {!selectable && (
          <Ionicons name="chevron-forward" size={16} color={t.colors.textMuted} />
        )}
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  selectBox: { padding: 2 },
  checkBox: { padding: 2 },
  content: { flex: 1, gap: 4 },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flexWrap: 'wrap',
  },
  metaText: { fontSize: theme.typography.small },
  projectDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  labelsRow: { flexDirection: 'row', gap: 4 },
  labelDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
