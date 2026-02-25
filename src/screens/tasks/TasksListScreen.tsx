import { useCallback, useLayoutEffect, useMemo, useState } from 'react';
import {
  Alert,
  SectionList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { isToday, isPast, parseISO, isValid } from 'date-fns';

import { AppText } from '@/components/ui/AppText';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppFAB } from '@/components/ui/AppFAB';
import { EmptyState } from '@/components/app/EmptyState';
import { TaskCard } from '@/components/app/TaskCard';
import { FilterBar } from '@/components/tasks/FilterBar';
import { TaskFilters, BATCH_MAX } from '@/api/types';
import {
  useBulkComplete,
  useBulkDelete,
  useDeleteTask,
  useLabels,
  useProjects,
  useTasks,
  useToggleTask,
} from '@/hooks/useTasks';
import { TasksStackParamList } from '@/navigation/MainTabs';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';
import { Task } from '@/types';

type SortOption = 'dueDate' | 'priority' | 'createdAt' | 'title';

type TaskSection = {
  title: string;
  icon: string;
  iconColor: string;
  data: Task[];
};

export const TasksListScreen = () => {
  const t = useAppTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<TasksStackParamList, 'TasksList'>>();

  const [filters, setFilters] = useState<TaskFilters>({
    limit: 100,
    notCompleted: true,
  });
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');

  const { data, isFetching, refetch } = useTasks(filters);
  const { data: projects = [] } = useProjects();
  const { data: labels = [] } = useLabels();
  const toggleTask = useToggleTask();
  const deleteTask = useDeleteTask();
  const bulkComplete = useBulkComplete();
  const bulkDelete = useBulkDelete();

  // Selection mode
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const selectMode = selected.size > 0;

  const toggleSelect = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const clearSelection = () => setSelected(new Set());
  const selectAll = () =>
    setSelected(
      new Set((data?.items ?? []).map((t) => t.id).slice(0, BATCH_MAX)),
    );

  // Batch actions
  const handleBatchComplete = (isCompleted: boolean) => {
    const ids = Array.from(selected);
    if (ids.length > BATCH_MAX) {
      Alert.alert('Limit', `Max ${BATCH_MAX} tasks at once.`);
      return;
    }
    Alert.alert(
      isCompleted ? 'Mark as done?' : 'Mark as open?',
      `Update ${ids.length} task(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await bulkComplete.mutateAsync({ taskIds: ids, isCompleted });
              clearSelection();
            } catch (e) {
              Alert.alert('Error', parseError(e));
            }
          },
        },
      ],
    );
  };

  const handleBatchDelete = () => {
    const ids = Array.from(selected);
    Alert.alert(
      'Delete tasks?',
      `${ids.length} task(s) will be permanently deleted.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await bulkDelete.mutateAsync({ taskIds: ids });
              clearSelection();
            } catch (e) {
              Alert.alert('Error', parseError(e));
            }
          },
        },
      ],
    );
  };

  const handleSwipeDelete = (taskId: string) => {
    Alert.alert('Delete task?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask.mutateAsync(taskId);
          } catch (e) {
            Alert.alert('Error', parseError(e));
          }
        },
      },
    ]);
  };

  // Header
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', gap: t.spacing.xs, paddingRight: t.spacing.xs }}>
          <TouchableOpacity
            style={{ padding: t.spacing.xs }}
            onPress={() => navigation.navigate('TaskCalendar')}
          >
            <MaterialCommunityIcons
              name="calendar-outline"
              size={22}
              color={t.colors.text}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={{ padding: t.spacing.xs }}
            onPress={() => navigation.navigate('Projects')}
          >
            <MaterialCommunityIcons
              name="folder-outline"
              size={22}
              color={t.colors.text}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={{ padding: t.spacing.xs }}
            onPress={() => navigation.navigate('Labels')}
          >
            <MaterialCommunityIcons
              name="tag-outline"
              size={22}
              color={t.colors.text}
            />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, t]);

  // Sort + group tasks TickTick-style
  const sections: TaskSection[] = useMemo(() => {
    const tasks = [...(data?.items ?? [])];

    // Sort
    tasks.sort((a, b) => {
      if (sortBy === 'priority') return a.priority - b.priority;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'createdAt') {
        return (
          new Date(b.createdAt ?? 0).getTime() -
          new Date(a.createdAt ?? 0).getTime()
        );
      }
      // dueDate: null→last
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    });

    const overdue: Task[] = [];
    const today: Task[] = [];
    const upcoming: Task[] = [];
    const someday: Task[] = [];

    for (const task of tasks) {
      if (!task.dueDate) {
        someday.push(task);
        continue;
      }
      const d = parseISO(task.dueDate);
      if (!isValid(d)) {
        someday.push(task);
        continue;
      }
      if (isToday(d)) {
        today.push(task);
      } else if (isPast(d) && !task.isCompleted) {
        overdue.push(task);
      } else {
        upcoming.push(task);
      }
    }

    const result: TaskSection[] = [];
    if (overdue.length > 0)
      result.push({
        title: 'Overdue',
        icon: 'alert-circle-outline',
        iconColor: t.colors.danger,
        data: overdue,
      });
    if (today.length > 0)
      result.push({
        title: 'Today',
        icon: 'calendar-today',
        iconColor: t.colors.accent,
        data: today,
      });
    if (upcoming.length > 0)
      result.push({
        title: 'Upcoming',
        icon: 'calendar-arrow-right',
        iconColor: t.colors.success,
        data: upcoming,
      });
    if (someday.length > 0)
      result.push({
        title: 'Someday',
        icon: 'dots-horizontal-circle-outline',
        iconColor: t.colors.textMuted,
        data: someday,
      });

    // If showing completed tasks, add them in a separate section
    const completed = tasks.filter((tk) => tk.isCompleted);
    if (completed.length > 0)
      result.push({
        title: 'Completed',
        icon: 'check-all',
        iconColor: t.colors.success,
        data: completed,
      });

    return result;
  }, [data, sortBy, t]);

  const projectMap = useMemo(
    () => Object.fromEntries(projects.map((p) => [p.id, p])),
    [projects],
  );

  return (
    <AppScreen>
      <View
        style={{
          marginHorizontal: -t.spacing.md,
          marginTop: -t.spacing.lg,
          marginBottom: t.spacing.sm,
        }}
      >
        <FilterBar
          filters={filters}
          sortBy={sortBy}
          projects={projects.filter((p) => !p.isArchived)}
          labels={labels}
          onChange={(f) => setFilters({ ...f, limit: 100 })}
          onSortChange={setSortBy}
        />
      </View>

      {selectMode && (
        <View
          style={[
            styles.batchBar,
            {
              backgroundColor: t.colors.surface,
              borderRadius: t.radius.md,
              paddingHorizontal: t.spacing.md,
              paddingVertical: t.spacing.sm,
              marginBottom: t.spacing.sm,
            },
          ]}
        >
          <AppText muted size="small">
            {selected.size} selected
          </AppText>
          <View style={{ flexDirection: 'row', gap: t.spacing.sm }}>
            <TouchableOpacity onPress={selectAll} style={{ padding: t.spacing.xs }}>
              <AppText muted size="small">All</AppText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleBatchComplete(true)}
              style={{ padding: t.spacing.xs }}
            >
              <MaterialCommunityIcons
                name="check-all"
                size={20}
                color={t.colors.success}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleBatchDelete} style={{ padding: t.spacing.xs }}>
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={20}
                color={t.colors.danger}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={clearSelection} style={{ padding: t.spacing.xs }}>
              <MaterialCommunityIcons
                name="close"
                size={20}
                color={t.colors.textMuted}
              />
            </TouchableOpacity>
          </View>
        </View>
      )}

      <SectionList
        sections={sections}
        keyExtractor={(item, i) => item.id ?? `task-${i}`}
        stickySectionHeadersEnabled
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={refetch}
            tintColor={t.colors.accent}
          />
        }
        renderSectionHeader={({ section }) => (
          <View
            style={[
              styles.sectionHeader,
              {
                backgroundColor: t.colors.background,
                borderBottomColor: t.colors.border,
                paddingVertical: t.spacing.sm,
                marginBottom: t.spacing.xs,
              },
            ]}
          >
            <MaterialCommunityIcons
              name={section.icon as any}
              size={16}
              color={section.iconColor}
            />
            <AppText weight="semibold" color={section.iconColor}>
              {section.title}
            </AppText>
            <AppText muted size="small" style={{ marginLeft: 4 }}>
              ({section.data.length})
            </AppText>
          </View>
        )}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={() =>
              navigation.navigate('TaskDetail', { taskId: item.id })
            }
            onToggle={() =>
              toggleTask.mutate({
                id: item.id,
                isCompleted: !item.isCompleted,
              })
            }
            onDelete={() => handleSwipeDelete(item.id)}
            projectColor={
              item.projectId
                ? (projectMap[item.projectId]?.color ?? undefined)
                : undefined
            }
            projectName={
              item.projectId
                ? (projectMap[item.projectId]?.name ?? undefined)
                : undefined
            }
          />
        )}
        ItemSeparatorComponent={() => (
          <View style={{ height: t.spacing.sm }} />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="checkbox-marked-circle-outline"
            title="All done!"
            message="No tasks match these filters."
          />
        }
        contentContainerStyle={{ paddingBottom: 80 }}
      />

      {!selectMode && (
        <AppFAB onPress={() => navigation.navigate('TaskForm', {})} />
      )}
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  batchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
