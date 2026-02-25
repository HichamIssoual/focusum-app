/**
 * TaskCalendarScreen
 * AppCalendar at top, SectionList below showing tasks grouped by date.
 */
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  SectionList,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppCalendar } from '@/components/ui/AppCalendar';
import { AppCard } from '@/components/ui/AppCard';
import { PriorityBadge } from '@/components/app/PriorityBadge';
import { useCalendar, useProjects, useToggleTask } from '@/hooks/useTasks';
import { CalendarFilters } from '@/api/types';
import { TasksStackParamList } from '@/navigation/MainTabs';
import { formatCalendarDay, formatDate } from '@/utils/date';
import { useAppTheme } from '@/theme';
import { Task } from '@/types';

type CalendarSection = {
  date: string;
  data: Task[];
};

export const TaskCalendarScreen = () => {
  const t = useAppTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<TasksStackParamList>>();

  const [filters, setFilters] = useState<CalendarFilters>({
    includeCompleted: false,
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const { data: projects = [] } = useProjects();
  const {
    data: calendarData,
    isFetching,
    refetch,
    isLoading,
  } = useCalendar(filters);
  const toggleTask = useToggleTask();

  // Build marked dates for AppCalendar
  const markedDates = useMemo(() => {
    const marks: Record<string, any> = {};
    if (!calendarData) return marks;
    for (const [date, tasks] of Object.entries(calendarData)) {
      if (tasks.length > 0) {
        marks[date] = {
          marked: true,
          dotColor: t.colors.accent,
        };
      }
    }
    if (selectedDate) {
      marks[selectedDate] = {
        ...(marks[selectedDate] ?? {}),
        selected: true,
        selectedColor: t.colors.accent,
      };
    }
    return marks;
  }, [calendarData, selectedDate, t]);

  const sections: CalendarSection[] = useMemo(() => {
    if (!calendarData) return [];
    const entries = Object.entries(calendarData).sort(([a], [b]) =>
      a.localeCompare(b),
    );
    if (selectedDate) {
      // Show only selected date when picked
      const tasks = calendarData[selectedDate] ?? [];
      return [{ date: selectedDate, data: tasks }];
    }
    return entries.map(([date, tasks]) => ({ date, data: tasks }));
  }, [calendarData, selectedDate]);

  if (isLoading) {
    return (
      <AppScreen>
        <View style={styles.center}>
          <ActivityIndicator color={t.colors.accent} size="large" />
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <AppCalendar
        markedDates={markedDates}
        onDayPress={(day: { dateString: string }) => {
          setSelectedDate((prev) =>
            prev === day.dateString ? null : day.dateString,
          );
        }}
        style={{ marginBottom: t.spacing.md }}
      />

      {/* Filter pills */}
      <View
        style={[
          styles.controls,
          { gap: t.spacing.sm, marginBottom: t.spacing.md },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.pill,
            {
              borderColor: filters.includeCompleted
                ? t.colors.accent
                : t.colors.border,
              borderRadius: t.radius.pill,
              paddingHorizontal: t.spacing.sm,
              paddingVertical: t.spacing.xs,
            },
            filters.includeCompleted && {
              backgroundColor: t.colors.accent + '22',
            },
          ]}
          onPress={() =>
            setFilters((f) => ({
              ...f,
              includeCompleted: !f.includeCompleted,
            }))
          }
        >
          <AppText
            size="small"
            color={
              filters.includeCompleted ? t.colors.accent : t.colors.textMuted
            }
          >
            {filters.includeCompleted ? 'All tasks' : 'Open only'}
          </AppText>
        </TouchableOpacity>

        {projects.slice(0, 4).map((p) => (
          <TouchableOpacity
            key={p.id}
            style={[
              styles.pill,
              {
                borderColor:
                  filters.projectId === p.id
                    ? (p.color ?? t.colors.accent)
                    : t.colors.border,
                borderRadius: t.radius.pill,
                paddingHorizontal: t.spacing.sm,
                paddingVertical: t.spacing.xs,
              },
              filters.projectId === p.id && {
                backgroundColor: (p.color ?? t.colors.accent) + '22',
              },
            ]}
            onPress={() =>
              setFilters((f) => ({
                ...f,
                projectId: f.projectId === p.id ? undefined : p.id,
              }))
            }
          >
            <View
              style={[
                styles.colorDot,
                { backgroundColor: p.color ?? t.colors.accent },
              ]}
            />
            <AppText
              size="small"
              color={
                filters.projectId === p.id
                  ? (p.color ?? t.colors.accent)
                  : t.colors.textMuted
              }
            >
              {p.name}
            </AppText>
          </TouchableOpacity>
        ))}

        {selectedDate && (
          <TouchableOpacity
            onPress={() => setSelectedDate(null)}
            style={{ padding: t.spacing.xs }}
          >
            <MaterialCommunityIcons
              name="close-circle"
              size={16}
              color={t.colors.textMuted}
            />
          </TouchableOpacity>
        )}
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item, i) =>
          item.id ?? `cal-task-${i}`
        }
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
              },
            ]}
          >
            <AppText weight="semibold">
              {formatCalendarDay(section.date)}
            </AppText>
            {section.data.length > 0 && (
              <AppText muted size="small" style={{ marginLeft: 6 }}>
                {section.data.length} task{section.data.length !== 1 ? 's' : ''}
              </AppText>
            )}
          </View>
        )}
        renderItem={({ item, section }) => {
          if (section.data.length === 0) {
            return (
              <View style={{ paddingVertical: t.spacing.sm }}>
                <AppText muted size="small" style={{ fontStyle: 'italic' }}>
                  No tasks
                </AppText>
              </View>
            );
          }
          return (
            <AppCard
              onPress={() =>
                navigation.navigate('TaskDetail', { taskId: item.id })
              }
              accentColor={item.project?.color ?? undefined}
              accentSide={!!item.project}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
              <TouchableOpacity
                onPress={() =>
                  toggleTask.mutate({
                    id: item.id,
                    isCompleted: !item.isCompleted,
                  })
                }
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <MaterialCommunityIcons
                  name={item.isCompleted ? 'check-circle' : 'circle-outline'}
                  size={20}
                  color={
                    item.isCompleted
                      ? t.colors.success
                      : t.colors.textMuted
                  }
                />
              </TouchableOpacity>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText
                  weight="medium"
                  numberOfLines={1}
                  color={item.isCompleted ? t.colors.textSubtle : t.colors.text}
                  style={item.isCompleted ? styles.strikethrough : undefined}
                >
                  {item.title}
                </AppText>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <PriorityBadge priority={item.priority} />
                  {item.project && (
                    <>
                      <View
                        style={[
                          styles.colorDot,
                          {
                            backgroundColor:
                              item.project.color ?? t.colors.accent,
                          },
                        ]}
                      />
                      <AppText size="micro" muted>
                        {item.project.name}
                      </AppText>
                    </>
                  )}
                  {item.recurrenceRule && (
                    <MaterialCommunityIcons
                      name="repeat"
                      size={11}
                      color={t.colors.textMuted}
                    />
                  )}
                </View>
              </View>
            </AppCard>
          );
        }}
        ItemSeparatorComponent={() => (
          <View style={{ height: t.spacing.xs }} />
        )}
        ListEmptyComponent={
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              paddingTop: t.spacing.xl,
            }}
          >
            <AppText muted>No tasks in this date range.</AppText>
          </View>
        }
        contentContainerStyle={{ paddingBottom: t.spacing.xl }}
      />
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  controls: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1 },
  colorDot: { width: 8, height: 8, borderRadius: 4 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  strikethrough: { textDecorationLine: 'line-through' },
});
