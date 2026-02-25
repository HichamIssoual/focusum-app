import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { format, startOfDay } from 'date-fns';

import { AppScreen } from '@/components/ui/AppScreen';
import { AppText } from '@/components/ui/AppText';
import { AppFAB } from '@/components/ui/AppFAB';
import { AppBottomSheetRef } from '@/components/ui/AppBottomSheet';
import { AppActionSheet, AppActionSheetRef } from '@/components/ui/AppActionSheet';
import { AppConfirmDialog, AppConfirmDialogRef } from '@/components/ui/AppConfirmDialog';
import { AppProgressBar } from '@/components/ui/AppProgressBar';
import {
  HabitMiniCalendar,
  DaySummary,
} from '@/components/habits/HabitMiniCalendar';
import { SimpleHabitCard } from '@/components/habits/SimpleHabitCard';
import { ProgressHabitCard } from '@/components/habits/ProgressHabitCard';
import { ElasticHabitCard } from '@/components/habits/ElasticHabitCard';
import { HabitRow } from '@/components/habits/HabitRow';
import { HabitTypePickerSheet } from '@/components/habits/HabitTypePickerSheet';
import { HabitSortSheet, HabitSortOption } from '@/components/habits/HabitSortSheet';
import { HabitsFilterDrawer, TypeFilter } from '@/components/habits/HabitsFilterDrawer';
import { useQueries } from '@tanstack/react-query';
import { ElasticLogSheet, ElasticLogSheetRef } from '@/components/habits/ElasticLogSheet';
import { ProgressLogSheet, ProgressLogSheetRef } from '@/components/habits/ProgressLogSheet';
import { useMonthHeatmap } from '@/hooks/useMonthHeatmap';
import {
  habitsKeys,
  useHabits,
  useDueHabits,
  useLogHabit,
  useDeleteHabit,
} from '@/hooks/useHabits';
import { habitApi } from '@/api/endpoints/habits';
import { HabitsStackParamList } from '@/navigation/MainTabs';
import { Habit, HabitDueItem, HabitStreak, HabitType } from '@/types';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';

const TYPE_TITLES: Record<TypeFilter, string> = {
  ALL: 'All Habits',
  SIMPLE: 'Simple Habits',
  PROGRESS: 'Progress Habits',
  ELASTIC: 'Elastic Habits',
};

export const HabitsListScreen = ({ route, navigation }: NativeStackScreenProps<HabitsStackParamList, 'HabitsList'>) => {
  const t = useAppTheme();

  // ── Type filter (local state, driven by custom drawer) ──
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('ALL');
  const [drawerOpen, setDrawerOpen] = useState(false);

  // ── Header: hamburger menu + dynamic title ──────────────
  useLayoutEffect(() => {
    navigation.setOptions({
      title: TYPE_TITLES[typeFilter] ?? 'Habits',
      headerLeft: () => (
        <TouchableOpacity
          onPress={() => setDrawerOpen(true)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{ padding: 4, marginRight: 8 }}
        >
          <MaterialCommunityIcons name="menu" size={24} color={t.colors.text} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, typeFilter, t.colors.text]);

  // ── Refs ────────────────────────────────────────────────
  const typePickerRef = useRef<AppBottomSheetRef>(null);
  const sortSheetRef = useRef<AppBottomSheetRef>(null);
  const elasticLogRef = useRef<ElasticLogSheetRef>(null);
  const progressLogRef = useRef<ProgressLogSheetRef>(null);
  const actionSheetRef = useRef<AppActionSheetRef>(null);
  const confirmDialogRef = useRef<AppConfirmDialogRef>(null);

  // ── Selected date (controls both calendar + habit list) ──
  const [selectedDate, setSelectedDate] = useState(new Date());
  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');

  // ── Visible month (for heatmap pre-fetch) ──
  const [visibleMonth, setVisibleMonth] = useState(new Date());

  // ── Sort ────────────────────────────────────────────────
  const [sortOption, setSortOption] = useState<HabitSortOption>('alphabetical');

  // ── Habits (paginated, used as fallback) ────────────────
  const [page, setPage] = useState(1);
  const [allItems, setAllItems] = useState<Habit[]>([]);
  const { data, isFetching, refetch } = useHabits({ page, limit: 50 });
  const hasMore = data ? page < data.totalPages : false;

  // ── Due habits for the selected date ────────────────────
  const { data: rawDueItems = [], refetch: refetchDue } = useDueHabits({
    date: selectedDateStr,
  });

  // Filter out habits that were created after the selected date
  const dueItems = useMemo(() => {
    // Build a createdAt lookup from the paginated allItems list
    const createdAtMap = new Map<string, string>();
    allItems.forEach((h) => { if (h.createdAt) createdAtMap.set(h.id, h.createdAt); });

    const selDay = startOfDay(selectedDate);
    return rawDueItems.filter((item) => {
      const createdAt = createdAtMap.get(item.id);
      if (!createdAt) return true; // no createdAt info yet → show (safe default)
      return selDay >= startOfDay(new Date(createdAt));
    });
  }, [rawDueItems, allItems, selectedDate]);

  // ── Mutations ───────────────────────────────────────────
  const logHabit = useLogHabit();
  const deleteHabit = useDeleteHabit();

  // ── Batch streak queries (replaces N+1 StreakWrapper) ───
  const visibleHabitIds = useMemo(() => {
    const ids = dueItems.map((d) => d.id);
    if (ids.length === 0) return allItems.map((h) => h.id);
    return ids;
  }, [dueItems, allItems]);

  const streakQueries = useQueries({
    queries: visibleHabitIds.map((id) => ({
      queryKey: habitsKeys.streak(id),
      queryFn: () => habitApi.streak(id),
      staleTime: 60_000,
    })),
  });

  const streakMap = useMemo<Record<string, HabitStreak>>(() => {
    const map: Record<string, HabitStreak> = {};
    visibleHabitIds.forEach((id, i) => {
      const data = streakQueries[i]?.data as HabitStreak | undefined;
      if (data) map[id] = data;
    });
    return map;
  }, [visibleHabitIds, streakQueries]);

  // ── Due summaries for calendar heatmap (full month) ──
  const heatmapHabits = useMemo(() => {
    if (typeFilter === 'ALL') return allItems;
    return allItems.filter((h) => h.type === typeFilter);
  }, [allItems, typeFilter]);
  const { summaries: monthSummaries } = useMonthHeatmap(heatmapHabits, visibleMonth);

  // Merge month heatmap with the accurate due-items data for the selected date
  const dueSummaries = useMemo<Record<string, DaySummary>>(() => {
    const map = { ...monthSummaries };
    // Override the selected date with the more accurate due-items data
    if (dueItems.length > 0) {
      const total = dueItems.length;
      const completed = dueItems.filter((d) => d.isCompletedForCurrentPeriod).length;
      map[selectedDateStr] = {
        date: selectedDate,
        total,
        completed,
        ratio: total > 0 ? completed / total : 0,
      };
    }
    return map;
  }, [monthSummaries, dueItems, selectedDateStr, selectedDate]);

  // ── Filtered + sorted list ──────────────────────────────
  const filteredItems = useMemo(() => {
    const showDueView = dueItems.length > 0;
    let items: HabitDueItem[] = showDueView ? dueItems : [];

    // Type filter
    if (typeFilter !== 'ALL') {
      items = items.filter((item) => item.type === typeFilter);
    }

    // Sort
    items = [...items];
    switch (sortOption) {
      case 'alphabetical':
        items.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'streak':
        items.sort(
          (a, b) =>
            (streakMap[b.id]?.currentStreak ?? 0) -
            (streakMap[a.id]?.currentStreak ?? 0),
        );
        break;
      case 'recent':
        items.sort((a, b) => {
          const aDate = streakMap[a.id]?.lastCompletedAt ?? '';
          const bDate = streakMap[b.id]?.lastCompletedAt ?? '';
          return bDate.localeCompare(aDate);
        });
        break;
    }

    return items;
  }, [dueItems, typeFilter, sortOption, streakMap]);

  // ── All-habits fallback (when no due items) ─────────────
  const allItemsFiltered = useMemo(() => {
    let items = [...allItems];
    if (typeFilter !== 'ALL') {
      items = items.filter((item) => item.type === typeFilter);
    }
    switch (sortOption) {
      case 'alphabetical':
        items.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'streak':
        items.sort(
          (a, b) =>
            (streakMap[b.id]?.currentStreak ?? 0) -
            (streakMap[a.id]?.currentStreak ?? 0),
        );
        break;
      case 'recent':
        items.sort((a, b) => {
          const aDate = streakMap[a.id]?.lastCompletedAt ?? '';
          const bDate = streakMap[b.id]?.lastCompletedAt ?? '';
          return bDate.localeCompare(aDate);
        });
        break;
    }
    return items;
  }, [allItems, typeFilter, sortOption, streakMap]);

  // ── List fade animation on date change ──────────────────
  const listFade = useMemo(() => new Animated.Value(1), []);
  const handleDateSelect = useCallback(
    (date: Date) => {
      Animated.timing(listFade, {
        toValue: 0.4,
        duration: 80,
        useNativeDriver: true,
      }).start(() => {
        setSelectedDate(date);
        Animated.timing(listFade, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }).start();
      });
    },
    [listFade],
  );

  useEffect(() => {
    if (data?.items) {
      setAllItems((prev) =>
        page === 1 ? data.items : [...prev, ...data.items],
      );
    }
  }, [data, page]);

  const loadMore = () => {
    if (hasMore && !isFetching) setPage((p) => p + 1);
  };

  const handleRefresh = () => {
    setPage(1);
    refetch();
    refetchDue();
  };

  // ── Handlers ────────────────────────────────────────────
  const handleToggleSimple = (habitId: string) => {
    logHabit.mutate(
      { habitId },
      { onError: (e) => Alert.alert('Error', parseError(e)) },
    );
  };



  const handleDelete = (habitId: string, title: string) => {
    confirmDialogRef.current?.show({
      title: 'Delete habit?',
      message: `"${title}" and all its logs will be permanently deleted.`,
      confirmLabel: 'Delete',
      destructive: true,
      icon: 'delete-outline',
      onConfirm: () => {
        setAllItems((prev) => prev.filter((h) => h.id !== habitId));
        deleteHabit.mutate(habitId, {
          onError: (e) => Alert.alert('Error', parseError(e)),
        });
      },
    });
  };

  const handleShowActions = (habitId: string, title: string) => {
    actionSheetRef.current?.show(title, [
      {
        label: 'Edit Habit',
        icon: 'pencil-outline',
        onPress: () => navigation.navigate('HabitForm', { habitId }),
      },
      {
        label: 'View Details',
        icon: 'eye-outline',
        onPress: () => navigation.navigate('HabitDetail', { habitId }),
      },
      {
        label: 'Delete Habit',
        icon: 'delete-outline',
        destructive: true,
        onPress: () => handleDelete(habitId, title),
      },
    ]);
  };

  const showDueView = dueItems.length > 0;
  const listData = showDueView ? filteredItems : allItemsFiltered;

  // ── Render a due item card by type ──────────────────────
  const renderDueItem = ({ item }: { item: HabitDueItem }) => {
    const common = {
      item,
      streak: streakMap[item.id],
      onPress: () => navigation.navigate('HabitDetail', { habitId: item.id }),
      onEdit: () => navigation.navigate('HabitForm', { habitId: item.id }),
      onDelete: () => handleDelete(item.id, item.title),
      onLongPress: () => handleShowActions(item.id, item.title),
    };

    switch (item.type) {
      case 'SIMPLE':
        return (
          <SimpleHabitCard
            {...common}
            onToggle={() => handleToggleSimple(item.id)}
          />
        );
      case 'PROGRESS':
        return (
          <ProgressHabitCard
            {...common}
            onLogProgress={() =>
              progressLogRef.current?.expand(
                item.id,
                item.title,
                item.iconName ?? '',
                item.iconColor ?? '',
                item.progress?.currentValue ?? 0,
                item.progress?.targetValue ?? null,
                item.progress?.unit ?? null,
              )
            }
          />
        );
      case 'ELASTIC':
        return (
          <ElasticHabitCard
            {...common}
            onLogPerformance={() =>
              elasticLogRef.current?.expand(item.id)
            }
          />
        );
      default:
        return null;
    }
  };

  // ── Render a non-due habit (fallback) ───────────────────
  const renderHabitItem = ({ item }: { item: Habit }) => (
    <HabitRow
      item={item}
      onPress={() => navigation.navigate('HabitDetail', { habitId: item.id })}
    />
  );

  // ── Summary bar ─────────────────────────────────────────
  const dueTotal = dueItems.length;
  const dueCompleted = dueItems.filter((d) => d.isCompletedForCurrentPeriod).length;

  return (
    <View style={[styles.root, { backgroundColor: t.colors.background }]}>
      {/* Mini Calendar */}
      <HabitMiniCalendar
        selectedDate={selectedDate}
        onDateSelect={handleDateSelect}
        dueSummaries={dueSummaries}
        onMonthChange={setVisibleMonth}
      />

      {/* Summary bar */}
      <View style={[styles.summaryBar, { paddingHorizontal: t.spacing.md }]}>
        <View style={{ flex: 1 }}>
          <AppText size="subheading" weight="bold">
            {format(selectedDate, 'EEEE')}
          </AppText>
          <AppText size="small" muted>
            {format(selectedDate, 'MMMM d, yyyy')}
          </AppText>
        </View>

        <View style={styles.summaryRight}>
          {/* Completion ring */}
          {showDueView && dueTotal > 0 && (
            <View
              style={[
                styles.completionRing,
                {
                  borderColor:
                    dueCompleted === dueTotal
                      ? t.colors.success
                      : t.colors.accent + '66',
                  backgroundColor:
                    dueCompleted === dueTotal
                      ? t.colors.successDim
                      : 'transparent',
                },
              ]}
            >
              <AppText
                size="small"
                weight="bold"
                color={
                  dueCompleted === dueTotal
                    ? t.colors.success
                    : t.colors.accent
                }
              >
                {dueCompleted}/{dueTotal}
              </AppText>
            </View>
          )}

          {/* Sort button */}
          <TouchableOpacity
            onPress={() => sortSheetRef.current?.expand()}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[
              styles.sortButton,
              { backgroundColor: t.colors.surfaceAlt, borderRadius: t.radius.sm },
            ]}
          >
            <MaterialCommunityIcons
              name="sort-variant"
              size={18}
              color={t.colors.textMuted}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Completion progress bar */}
      {showDueView && dueTotal > 0 && (
        <View style={{ paddingHorizontal: t.spacing.md, paddingBottom: t.spacing.xs }}>
          <AppProgressBar
            progress={dueTotal > 0 ? dueCompleted / dueTotal : 0}
            height={4}
            color={dueCompleted === dueTotal ? t.colors.success : t.colors.accent}
          />
        </View>
      )}

      {/* Habit list */}
      <Animated.View style={{ flex: 1, opacity: listFade }}>
        {showDueView ? (
          <FlatList
            data={filteredItems}
            keyExtractor={(item) => item.id}
            renderItem={renderDueItem}
            ItemSeparatorComponent={() => (
              <View style={{ height: t.spacing.sm }} />
            )}
            refreshControl={
              <RefreshControl
                refreshing={isFetching}
                onRefresh={handleRefresh}
                tintColor={t.colors.accent}
              />
            }
            ListEmptyComponent={
              !isFetching ? (
                <View style={styles.emptyContainer}>
                  <View
                    style={[
                      styles.emptyIconCircle,
                      { backgroundColor: t.colors.successDim },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="check-all"
                      size={36}
                      color={t.colors.success}
                    />
                  </View>
                  <AppText
                    size="subheading"
                    weight="semibold"
                    align="center"
                    style={{ marginTop: t.spacing.md }}
                  >
                    {typeFilter === 'ALL'
                      ? 'No habits due today'
                      : `No ${typeFilter.toLowerCase()} habits due`}
                  </AppText>
                  <AppText
                    size="small"
                    muted
                    align="center"
                    style={{ marginTop: t.spacing.xs, maxWidth: 240 }}
                  >
                    Enjoy your free time or create a new habit to fill this day
                  </AppText>
                </View>
              ) : null
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: t.spacing.md,
              paddingTop: t.spacing.xs,
              paddingBottom: 100,
            }}
          />
        ) : (
          <FlatList
            data={allItemsFiltered as any}
            keyExtractor={(item: Habit) => item.id}
            renderItem={renderHabitItem as any}
            ItemSeparatorComponent={() => (
              <View style={{ height: t.spacing.sm }} />
            )}
            refreshControl={
              <RefreshControl
                refreshing={isFetching}
                onRefresh={handleRefresh}
                tintColor={t.colors.accent}
              />
            }
            ListEmptyComponent={
              !isFetching ? (
                <View style={styles.emptyContainer}>
                  <View
                    style={[
                      styles.emptyIconCircle,
                      { backgroundColor: t.colors.accentDim },
                    ]}
                  >
                    <MaterialCommunityIcons
                      name="rocket-launch-outline"
                      size={36}
                      color={t.colors.accent}
                    />
                  </View>
                  <AppText
                    size="subheading"
                    weight="semibold"
                    align="center"
                    style={{ marginTop: t.spacing.md }}
                  >
                    No habits yet
                  </AppText>
                  <AppText
                    size="small"
                    muted
                    align="center"
                    style={{ marginTop: t.spacing.xs, maxWidth: 240 }}
                  >
                    Start building better routines by tapping the + button below
                  </AppText>
                </View>
              ) : null
            }
            onEndReached={loadMore}
            onEndReachedThreshold={0.2}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: t.spacing.md,
              paddingTop: t.spacing.xs,
              paddingBottom: 100,
            }}
          />
        )}
      </Animated.View>

      {/* FAB → Type picker → Full form */}
      <AppFAB onPress={() => typePickerRef.current?.expand()} />

      {/* Bottom sheets */}
      <HabitTypePickerSheet
        ref={typePickerRef}
        onSelect={(type) => navigation.navigate('HabitForm', { initialType: type })}
      />
      <HabitSortSheet ref={sortSheetRef} value={sortOption} onChange={setSortOption} />
      <ElasticLogSheet ref={elasticLogRef} />
      <ProgressLogSheet ref={progressLogRef} />
      <AppActionSheet ref={actionSheetRef} />
      <AppConfirmDialog ref={confirmDialogRef} />

      {/* Filter drawer */}
      <HabitsFilterDrawer
        visible={drawerOpen}
        activeFilter={typeFilter}
        onClose={() => setDrawerOpen(false)}
        onSelectFilter={setTypeFilter}
        onAddHabit={() => typePickerRef.current?.expand()}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  summaryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  completionRing: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sortButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 260,
    paddingVertical: 40,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
