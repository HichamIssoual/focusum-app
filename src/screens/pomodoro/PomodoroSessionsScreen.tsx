/**
 * PomodoroSessionsScreen
 *
 * Paginated list of all Pomodoro sessions for the current user.
 * - Infinite-append on scroll (same pattern as HabitsListScreen)
 * - Abandoned sessions are visually highlighted in red
 * - Columns: date, planned duration, actual duration, status
 */
import { useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { usePomodoroSessions } from '@/hooks/usePomodoro';
import { PomodoroSession } from '@/types';
import { formatDate, formatTime } from '@/utils/date';
import { theme, useAppTheme } from '@/theme';

// ─── Status badge helpers ─────────────────────────────────────────────────────
type StatusMeta = { text: string; color: string };

// ─── Session card ─────────────────────────────────────────────────────────────
const SessionCard = ({ item }: { item: PomodoroSession }) => {
  const t = useAppTheme();
  const getStatus = (s: PomodoroSession): StatusMeta => {
    if (s.isActive) return { text: 'In progress', color: t.colors.warning };
    if (s.isAbandoned) return { text: 'Abandoned', color: t.colors.danger };
    return { text: 'Completed', color: t.colors.success };
  };
  const status = getStatus(item);
  return (
    <Card style={[styles.card, item.isAbandoned && { borderColor: t.colors.danger + '55', borderWidth: 1 }]}>
      {/* Row 1: date + status badge */}
      <View style={styles.cardHeader}>
        <View>
          <AppText weight="medium">{formatDate(item.startedAt)}</AppText>
          <AppText muted size="small">
            {formatTime(item.startedAt)}
          </AppText>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: status.color + '22' }]}>
          <AppText size="small" weight="medium" style={{ color: status.color }}>
            {status.text}
          </AppText>
        </View>
      </View>

      {/* Row 2: metric cells */}
      <View style={styles.metricsRow}>
        <MetricCell label="Planned" value={`${item.plannedDuration} min`} />
        <View style={[styles.metricDivider, { backgroundColor: t.colors.border }]} />
        <MetricCell
          label="Actual"
          value={item.actualDuration != null ? `${item.actualDuration} min` : '—'}
          dimmed={item.actualDuration == null}
        />
        {item.taskId != null && (
          <>
            <View style={[styles.metricDivider, { backgroundColor: t.colors.border }]} />
            <MetricCell label="Task" value="linked" />
          </>
        )}
      </View>
    </Card>
  );
};

const MetricCell = ({
  label,
  value,
  dimmed = false,
}: {
  label: string;
  value: string;
  dimmed?: boolean;
}) => {
  const t = useAppTheme();
  return (
    <View style={styles.metricCell}>
      <AppText muted size="small">
        {label}
      </AppText>
      <AppText weight="medium" style={dimmed ? { color: t.colors.textMuted } : undefined}>
        {value}
      </AppText>
    </View>
  );
};

// ─── Screen ───────────────────────────────────────────────────────────────────
export const PomodoroSessionsScreen = () => {
  const [page, setPage] = useState(1);
  const [allItems, setAllItems] = useState<PomodoroSession[]>([]);
  const { data, isFetching, refetch } = usePomodoroSessions({ page, limit: 20 });
  const hasMore = data ? page < data.totalPages : false;
  const t = useAppTheme();

  useEffect(() => {
    if (data?.items) {
      setAllItems((prev) => (page === 1 ? data.items : [...prev, ...data.items]));
    }
  }, [data]);

  const loadMore = () => {
    if (hasMore && !isFetching) setPage((p) => p + 1);
  };

  const handleRefresh = () => {
    setPage(1);
    refetch();
  };

  return (
    <FlatList
      data={allItems}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <SessionCard item={item} />}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListEmptyComponent={!isFetching ? <EmptyState message="No sessions yet" /> : null}
      ListHeaderComponent={
        data ? (
          <AppText muted size="small" style={styles.totalCount}>
            {data.total} session{data.total !== 1 ? 's' : ''} total
          </AppText>
        ) : null
      }
      refreshControl={
        <RefreshControl
          refreshing={isFetching && page === 1}
          onRefresh={handleRefresh}
            tintColor={t.colors.accent}
        />
      }
      onEndReached={loadMore}
      onEndReachedThreshold={0.2}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
    />
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  list: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  totalCount: {
    marginBottom: theme.spacing.sm,
  },
  card: {
    gap: theme.spacing.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 3,
    borderRadius: theme.radius.pill,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  metricCell: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  metricDivider: {
    width: 1,
    height: 36,
    marginHorizontal: theme.spacing.xs,
  },
  separator: {
    height: theme.spacing.sm,
  },
});
