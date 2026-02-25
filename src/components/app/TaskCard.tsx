import { useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { PriorityBadge } from './PriorityBadge';
import { ProjectBadge } from './ProjectBadge';
import { LabelBadge } from './LabelBadge';
import { Task } from '@/types';
import { formatDate } from '@/utils/date';
import { useAppTheme } from '@/theme';

interface Props {
  task: Task;
  onPress?: () => void;
  onToggle?: () => void;
  onDelete?: () => void;
  projectColor?: string;
  projectName?: string;
  labelNames?: { name: string; color?: string | null }[];
}

export const TaskCard = ({
  task,
  onPress,
  onToggle,
  onDelete,
  projectColor,
  projectName,
  labelNames,
}: Props) => {
  const t = useAppTheme();
  const swipeRef = useRef<Swipeable>(null);

  const handleComplete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    swipeRef.current?.close();
    onToggle?.();
  };

  const handleDelete = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    swipeRef.current?.close();
    onDelete?.();
  };

  const renderLeftActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) => {
    const scale = dragX.interpolate({
      inputRange: [0, 80],
      outputRange: [0.7, 1],
      extrapolate: 'clamp',
    });
    return (
      <TouchableOpacity
        onPress={handleComplete}
        activeOpacity={0.85}
        style={[styles.swipeAction, { backgroundColor: t.colors.success }]}
      >
        <Animated.View style={{ transform: [{ scale }] }}>
          <MaterialCommunityIcons
            name={task.isCompleted ? 'restore' : 'check-bold'}
            size={24}
            color="#fff"
          />
        </Animated.View>
      </TouchableOpacity>
    );
  };

  const renderRightActions = (
    _progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-80, 0],
      outputRange: [1, 0.7],
      extrapolate: 'clamp',
    });
    return (
      <TouchableOpacity
        onPress={handleDelete}
        activeOpacity={0.85}
        style={[styles.swipeAction, { backgroundColor: t.colors.danger }]}
      >
        <Animated.View style={{ transform: [{ scale }] }}>
          <MaterialCommunityIcons name="trash-can-outline" size={24} color="#fff" />
        </Animated.View>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable
      ref={swipeRef}
      friction={2}
      overshootLeft={false}
      overshootRight={false}
      leftThreshold={60}
      rightThreshold={60}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
    >
      <AppCard
        onPress={onPress}
        accentColor={projectColor}
        accentSide={!!projectColor}
        style={{ paddingVertical: t.spacing.sm }}
      >
        <View style={styles.row}>
          <TouchableOpacity
            onPress={handleComplete}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[styles.check, { minWidth: t.touch.min, minHeight: t.touch.min }]}
          >
            <MaterialCommunityIcons
              name={task.isCompleted ? 'check-circle' : 'circle-outline'}
              size={22}
              color={task.isCompleted ? t.colors.success : t.colors.borderStrong}
            />
          </TouchableOpacity>

          <View style={styles.body}>
            <AppText
              weight="medium"
              numberOfLines={2}
              color={task.isCompleted ? t.colors.textSubtle : t.colors.text}
              style={task.isCompleted ? styles.strike : undefined}
            >
              {task.title}
            </AppText>

            {task.description ? (
              <AppText size="small" muted numberOfLines={1}>
                {task.description}
              </AppText>
            ) : null}

            <View style={styles.meta}>
              <PriorityBadge priority={task.priority} />
              {projectName && (
                <ProjectBadge name={projectName} color={projectColor ?? null} />
              )}
              {labelNames?.map((l) => (
                <LabelBadge key={l.name} name={l.name} color={l.color} />
              ))}
              {task.dueDate && (
                <View style={styles.dateRow}>
                  <MaterialCommunityIcons
                    name="calendar-outline"
                    size={11}
                    color={t.colors.textMuted}
                  />
                  <AppText size="micro" color={t.colors.textMuted}>
                    {formatDate(task.dueDate)}
                  </AppText>
                </View>
              )}
              {task.recurrenceRule ? (
                <MaterialCommunityIcons
                  name="repeat"
                  size={12}
                  color={t.colors.textSubtle}
                />
              ) : null}
              {task.estimatedPomodoros != null &&
              task.estimatedPomodoros > 0 ? (
                <View style={styles.dateRow}>
                  <MaterialCommunityIcons
                    name="timer-outline"
                    size={11}
                    color={t.colors.textSubtle}
                  />
                  <AppText size="micro" subtle>
                    {task.estimatedPomodoros}
                  </AppText>
                </View>
              ) : null}
              {(task as any).subtasks?.length > 0 ? (
                <View style={styles.dateRow}>
                  <MaterialCommunityIcons
                    name="format-list-checks"
                    size={11}
                    color={t.colors.textSubtle}
                  />
                  <AppText size="micro" subtle>
                    {(task as any).subtasks.filter((s: any) => s.isCompleted).length}/
                    {(task as any).subtasks.length}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>

          <MaterialCommunityIcons
            name="chevron-right"
            size={18}
            color={t.colors.textSubtle}
          />
        </View>
      </AppCard>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  check: { alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 4 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  strike: { textDecorationLine: 'line-through' },
  swipeAction: {
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    marginVertical: 2,
    marginHorizontal: 2,
  },
});
