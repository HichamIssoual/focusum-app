import React, { useLayoutEffect } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppDivider } from '@/components/ui/AppDivider';
import { EmptyState } from '@/components/app/EmptyState';
import { PriorityBadge } from '@/components/app/PriorityBadge';
import { ProjectBadge } from '@/components/app/ProjectBadge';
import { LabelBadge } from '@/components/app/LabelBadge';
import { SubtaskRow } from '@/components/app/SubtaskRow';
import {
  useDeleteTask,
  useDuplicateTask,
  useTask,
  useTasks,
  useToggleTask,
} from '@/hooks/useTasks';
import { useTaskFocusStats } from '@/hooks/usePomodoro';
import { TasksStackParamList } from '@/navigation/MainTabs';
import { formatDate } from '@/utils/date';
import { parseError } from '@/utils/error';
import { decodeRecurrenceRule } from '@/utils/recurrence';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<TasksStackParamList, 'TaskDetail'>;

export const TaskDetailScreen = ({ route, navigation }: Props) => {
  const t = useAppTheme();
  const { taskId } = route.params;
  const { data: task, isLoading, refetch } = useTask(taskId);
  const { data: subtasks } = useTasks({ limit: 50 });
  const children = (subtasks?.items ?? []).filter(
    (tk) => tk.parentTaskId === taskId,
  );

  const toggleTask = useToggleTask();
  const deleteTask = useDeleteTask();
  const duplicateTask = useDuplicateTask();
  const { data: focusStats } = useTaskFocusStats(taskId);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', gap: t.spacing.xs, paddingRight: t.spacing.xs }}>
          <TouchableOpacity
            style={{ padding: t.spacing.xs }}
            onPress={() => navigation.navigate('TaskForm', { taskId })}
          >
            <MaterialCommunityIcons
              name="pencil-outline"
              size={20}
              color={t.colors.text}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={{ padding: t.spacing.xs }}
            onPress={handleDuplicate}
          >
            <MaterialCommunityIcons
              name="content-copy"
              size={20}
              color={t.colors.text}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={{ padding: t.spacing.xs }}
            onPress={handleDelete}
          >
            <MaterialCommunityIcons
              name="trash-can-outline"
              size={20}
              color={t.colors.danger}
            />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, taskId, task]);

  const handleToggle = async () => {
    if (!task) return;
    try {
      const updated = await toggleTask.mutateAsync({
        id: task.id,
        isCompleted: !task.isCompleted,
      });
      if (
        !task.isCompleted &&
        updated.recurrenceRule &&
        !updated.isCompleted
      ) {
        Alert.alert(
          'Next occurrence',
          `Recurring task rolled forward to ${formatDate(updated.dueDate)}.`,
        );
      }
      refetch();
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  const handleDuplicate = () => {
    Alert.alert(
      'Duplicate task?',
      'A copy with "(copy)" appended will be created.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Duplicate',
          onPress: async () => {
            try {
              await duplicateTask.mutateAsync(taskId);
              navigation.goBack();
            } catch (e) {
              Alert.alert('Error', parseError(e));
            }
          },
        },
      ],
    );
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete task?',
      'This task will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteTask.mutateAsync(taskId);
              navigation.goBack();
            } catch (e) {
              Alert.alert('Error', parseError(e));
            }
          },
        },
      ],
    );
  };

  if (isLoading) {
    return (
      <AppScreen>
        <View style={styles.center}>
          <ActivityIndicator color={t.colors.accent} size="large" />
        </View>
      </AppScreen>
    );
  }

  if (!task) {
    return (
      <AppScreen>
        <EmptyState icon="alert-circle-outline" title="Task not found" />
      </AppScreen>
    );
  }

  const recurrence = decodeRecurrenceRule(task.recurrenceRule);

  return (
    <AppScreen scroll>
      {/* Title & description */}
      <AppCard>
        <AppText size="heading" weight="bold">
          {task.title}
        </AppText>
        {task.description ? (
          <AppText muted style={{ marginTop: t.spacing.sm }}>
            {task.description}
          </AppText>
        ) : null}
      </AppCard>

      {/* Completion toggle */}
      <AppButton
        label={task.isCompleted ? 'Mark as Open' : 'Mark as Done'}
        onPress={handleToggle}
        loading={toggleTask.isPending}
        variant={task.isCompleted ? 'secondary' : 'primary'}
        style={{ marginTop: t.spacing.md }}
      />

      {/* Focus stats */}
      {focusStats && focusStats.totalSessions > 0 && (
        <View style={[styles.section, { marginTop: t.spacing.lg }]}>
          <AppText weight="semibold" style={{ marginBottom: t.spacing.sm }}>
            Focus stats
          </AppText>
          <View style={styles.focusRow}>
            <AppCard style={[styles.focusStat, { gap: 4 }]}>
              <AppText size="heading" weight="bold">
                {focusStats.totalSessions}
              </AppText>
              <AppText muted size="small">
                Sessions
              </AppText>
            </AppCard>
            <AppCard style={[styles.focusStat, { gap: 4 }]}>
              <AppText size="heading" weight="bold">
                {focusStats.totalFocusMinutes}
              </AppText>
              <AppText muted size="small">
                Minutes
              </AppText>
            </AppCard>
            <AppCard style={[styles.focusStat, { gap: 4 }]}>
              <AppText size="heading" weight="bold" color={t.colors.danger}>
                {focusStats.abandonedSessions}
              </AppText>
              <AppText muted size="small">
                Abandoned
              </AppText>
            </AppCard>
          </View>
        </View>
      )}

      {/* Meta info */}
      <AppCard style={[styles.section, { marginTop: t.spacing.lg, gap: 0 }]}>
        <InfoRow label="Priority" value={<PriorityBadge priority={task.priority} />} />
        <AppDivider />
        <InfoRow label="Due date" value={formatDate(task.dueDate, 'No due date')} />
        <AppDivider />
        <InfoRow
          label="Status"
          value={task.isCompleted ? ' Completed' : ' Open'}
        />
        {task.estimatedPomodoros != null && (
          <>
            <AppDivider />
            <InfoRow
              label="Estimated pomodoros"
              value={String(task.estimatedPomodoros)}
            />
          </>
        )}
        {task.project && (
          <>
            <AppDivider />
            <InfoRow
              label="Project"
              value={
                <ProjectBadge
                  name={task.project.name}
                  color={task.project.color}
                />
              }
            />
          </>
        )}
        {recurrence.freq && (
          <>
            <AppDivider />
            <InfoRow
              label="Recurrence"
              value={
                recurrence.freq === 'DAILY' && recurrence.interval
                  ? `Every ${recurrence.interval} days`
                  : recurrence.freq.charAt(0) +
                    recurrence.freq.slice(1).toLowerCase()
              }
            />
          </>
        )}
      </AppCard>

      {/* Labels */}
      {task.labels && task.labels.length > 0 && (
        <View style={[styles.section, { marginTop: t.spacing.lg }]}>
          <AppText weight="semibold" style={{ marginBottom: t.spacing.sm }}>
            Labels
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.sm }}>
            {task.labels.map((l) => (
              <LabelBadge key={l.id} name={l.name} color={l.color} />
            ))}
          </View>
        </View>
      )}

      {/* Subtasks */}
      {children.length > 0 && (
        <View style={[styles.section, { marginTop: t.spacing.lg }]}>
          <AppText weight="semibold" style={{ marginBottom: t.spacing.sm }}>
            Subtasks ({children.filter((c) => c.isCompleted).length}/{children.length})
          </AppText>
          <AppCard style={{ gap: 0, padding: 0 }}>
            {children.map((child, idx) => (
              <SubtaskRow
                key={child.id}
                title={child.title}
                isCompleted={child.isCompleted}
                onPress={() =>
                  navigation.push('TaskDetail', { taskId: child.id })
                }
                onToggle={() =>
                  toggleTask.mutate({
                    id: child.id,
                    isCompleted: !child.isCompleted,
                  })
                }
                isLast={idx === children.length - 1}
              />
            ))}
          </AppCard>
        </View>
      )}

      {/* Add subtask CTA */}
      <TouchableOpacity
        style={[
          styles.subtaskCta,
          { marginTop: t.spacing.lg, padding: t.spacing.sm },
        ]}
        onPress={() =>
          navigation.navigate('TaskForm', { parentTaskId: taskId })
        }
      >
        <MaterialCommunityIcons
          name="plus-circle-outline"
          size={18}
          color={t.colors.accent}
        />
        <AppText color={t.colors.accent} size="small">
          Add subtask
        </AppText>
      </TouchableOpacity>
    </AppScreen>
  );
};

const InfoRow = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode | string;
}) => (
  <View style={styles.infoRow}>
    <AppText muted size="small">
      {label}
    </AppText>
    {typeof value === 'string' ? (
      <AppText weight="medium">{value}</AppText>
    ) : (
      value
    )}
  </View>
);

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  section: {},
  focusRow: { flexDirection: 'row', gap: 8 },
  focusStat: { flex: 1, alignItems: 'center' },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  subtaskCta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
