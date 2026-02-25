/**
 * PomodoroStatsScreen
 *
 * Focus statistics with optional date-range filter:
 *  • Total sessions (overall)
 *  • Total focus minutes (completed, non-abandoned)
 *  • Completed sessions count
 *  • Abandoned sessions count
 *
 * Uses two backend calls:
 *  1. GET /pomodoro/stats?from=&to= → completed count + focus minutes
 *  2. GET /pomodoro/sessions?from=&to=&limit=100 → full session list for
 *     abandoned / total counts (server caps at 100 per page).
 *
 * No business logic here — only aggregation for display.
 */
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { AppDatePicker } from '@/components/ui/AppDatePicker';
import { usePomodoroSessions, usePomodoroStats } from '@/hooks/usePomodoro';
import { toISODate } from '@/utils/date';
import { theme, useAppTheme } from '@/theme';

// ─── Metric card ──────────────────────────────────────────────────────────────
const StatCard = ({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) => {
  const t = useAppTheme();
  return (
    <Card style={[styles.statCard, accent && { borderColor: t.colors.accent + '55' }]}>
      <AppText size="heading" weight="bold" style={accent ? { color: t.colors.accent } : undefined}>
        {value}
      </AppText>
      <AppText muted size="small">
        {label}
      </AppText>
    </Card>
  );
};

// ─── Screen ───────────────────────────────────────────────────────────────────
export const PomodoroStatsScreen = () => {
  const today = toISODate(new Date());
  const t = useAppTheme();

  // Default range: last 30 days
  const defaultFrom = toISODate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  const [fromDate, setFromDate] = useState<Date | null>(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
  );
  const [toDate, setToDate] = useState<Date | null>(new Date());
  const [appliedFrom, setAppliedFrom] = useState(defaultFrom);
  const [appliedTo, setAppliedTo] = useState(today);

  const statsFilters = { from: appliedFrom || undefined, to: appliedTo || undefined };
  const sessionFilters = { from: appliedFrom || undefined, to: appliedTo || undefined, limit: 100 };

  const {
    data: stats,
    isFetching: statsFetching,
    refetch: refetchStats,
  } = usePomodoroStats(statsFilters);

  const {
    data: sessions,
    isFetching: sessionsFetching,
    refetch: refetchSessions,
  } = usePomodoroSessions(sessionFilters);

  const isFetching = statsFetching || sessionsFetching;

  const handleApply = () => {
    if (fromDate) setAppliedFrom(toISODate(fromDate));
    if (toDate) setAppliedTo(toISODate(toDate));
  };

  const handleRefresh = () => {
    refetchStats();
    refetchSessions();
  };

  // ── Derived counts from sessions list ──────────────────────────────────────
  const sessionItems = sessions?.items ?? [];
  const overallTotal = sessions?.total ?? 0;
  const abandonedCount = sessionItems.filter((s) => s.isAbandoned).length;
  // Completed = totalFocusDuration comes from stats endpoint (accurate)
  // Count-wise, use stats.totalSessions which excludes abandoned
  const completedCount = stats?.totalSessions ?? 0;
  const totalFocusDuration = stats?.totalFocusDuration ?? 0;

  // Edge-case note when sessions list is capped
  const isCapped = (sessions?.total ?? 0) > 100;

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isFetching}
          onRefresh={handleRefresh}
            tintColor={t.colors.accent}
        />
      }
    >
      {/* ── Date range filter ── */}
      <Card style={styles.filterCard}>
        <AppText weight="bold" style={styles.filterTitle}>Date range</AppText>
        <View style={styles.filterRow}>
          <View style={styles.filterField}>
            <AppDatePicker
              label="From"
              value={fromDate}
              onChange={(d) => setFromDate(d && !isNaN(d.getTime()) ? d : null)}
            />
          </View>
          <View style={styles.filterField}>
            <AppDatePicker
              label="To"
              value={toDate}
              onChange={(d) => setToDate(d && !isNaN(d.getTime()) ? d : null)}
            />
          </View>
        </View>
        <PrimaryButton title="Apply" onPress={handleApply} />
      </Card>

      {/* ── Stat cards ── */}
      <View style={styles.statsGrid}>
        <StatCard
          label="Total sessions"
          value={overallTotal}
          accent
        />
        <StatCard
          label="Focus minutes"
          value={totalFocusDuration}
          accent
        />
      </View>
      <View style={styles.statsGrid}>
        <StatCard
          label="Completed"
          value={completedCount}
        />
        <StatCard
          label="Abandoned"
          value={abandonedCount}
        />
      </View>

      {isCapped && (
        <AppText muted size="small" style={styles.capNote}>
          ⚠ Showing stats based on the latest 100 sessions in this range.
          Narrow the date range for full accuracy.
        </AppText>
      )}

      {/* ── Daily breakdown ── */}
      {stats && stats.sessionsByDay.length > 0 && (
        <View style={styles.section}>
          <AppText weight="bold" style={styles.sectionTitle}>
            Daily breakdown
          </AppText>
          {stats.sessionsByDay.map((day) => (
            <Card key={day.date} style={styles.dayCard}>
              <AppText weight="medium">{day.date}</AppText>
              <View style={styles.dayMeta}>
                <AppText muted size="small">
                  {day.totalSessions} session{day.totalSessions !== 1 ? 's' : ''}
                </AppText>
                <AppText muted size="small">
                  {day.totalFocusDuration} min
                </AppText>
              </View>
            </Card>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
  },
  filterCard: { gap: theme.spacing.sm },
  filterTitle: { marginBottom: theme.spacing.xs },
  filterRow: { flexDirection: 'row', gap: theme.spacing.sm },
  filterField: { flex: 1 },
  statsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  capNote: {
    textAlign: 'center',
    paddingHorizontal: theme.spacing.sm,
  },
  section: { gap: theme.spacing.sm },
  sectionTitle: { marginBottom: theme.spacing.xs },
  dayCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayMeta: { gap: 2, alignItems: 'flex-end' },
});

