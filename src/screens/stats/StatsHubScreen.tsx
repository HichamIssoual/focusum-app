/**
 * StatsHubScreen — overview of today's stats + navigation to all analytics
 * sub-screens. Loaded from Dashboard via the "Stats" entry card.
 */
import { RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { FullScreenLoader } from '@/components/FullScreenLoader';
import { useDailyStats, useOverviewStats, useWeeklyStats } from '@/hooks/useStats';
import { DashboardStackParamList } from '@/navigation/MainTabs';
import { toISODate } from '@/utils/date';
import { theme, useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<DashboardStackParamList, 'StatsHub'>;

// ─── Small helpers ────────────────────────────────────────────────────────────

const MetricPill = ({ label, value }: { label: string; value: string | number }) => {
  const t = useAppTheme();
  return (
    <View style={[styles.metricPill, { backgroundColor: t.colors.surface, borderColor: t.colors.border }]}>
      <AppText weight="bold" size="subheading">{value}</AppText>
      <AppText muted size="small">{label}</AppText>
    </View>
  );
};

const NavRow = ({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  onPress: () => void;
}) => {
  const t = useAppTheme();
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.75}>
      <Card style={styles.navRow}>
        <View style={[styles.navRowIcon, { backgroundColor: t.colors.accent + '22' }]}>
          <Ionicons name={icon} size={22} color={t.colors.accent} />
        </View>
        <View style={styles.navRowText}>
          <AppText weight="medium">{title}</AppText>
          <AppText muted size="small">{subtitle}</AppText>
        </View>
        <Ionicons name="chevron-forward" size={18} color={t.colors.textMuted} />
      </Card>
    </TouchableOpacity>
  );
};

// ─── Screen ───────────────────────────────────────────────────────────────────

export const StatsHubScreen = ({ navigation }: Props) => {
  const t = useAppTheme();
  const today = toISODate(new Date());
  const { data: overview, isLoading: ovLoading, refetch: refetchOv } = useOverviewStats();
  const { data: daily, isLoading: dayLoading, refetch: refetchDay } = useDailyStats({ date: today });
  const { data: weekly, isLoading: weekLoading, refetch: refetchWeek } = useWeeklyStats({ date: today });

  const isLoading = ovLoading && dayLoading && weekLoading;
  const isRefreshing = ovLoading || dayLoading || weekLoading;

  if (isLoading) return <FullScreenLoader />;

  const handleRefresh = () => {
    refetchOv();
    refetchDay();
    refetchWeek();
  };

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: t.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          tintColor={t.colors.accent}
        />
      }
    >
      {/* ── Overview ─────────────────────────────────────────── */}
      <AppText size="subheading" weight="bold" style={styles.sectionTitle}>Overview</AppText>
      <View style={styles.pillRow}>
        <MetricPill label="Active habits" value={overview?.activeHabitsCount ?? 0} />
        <MetricPill label="Tasks done" value={overview?.completedTasksCount ?? 0} />
        <MetricPill label="Sessions today" value={overview?.pomodoroSessionsToday ?? 0} />
        <MetricPill label="Focus mins" value={overview?.focusTimeToday ?? 0} />
      </View>

      {/* ── Today ────────────────────────────────────────────── */}
      <AppText size="subheading" weight="bold" style={styles.sectionTitle}>Today</AppText>
      <View style={styles.pillRow}>
        <MetricPill label="Pomodoros" value={daily?.pomodoroSessionsCount ?? 0} />
        <MetricPill label="Focus mins" value={daily?.totalFocusDuration ?? 0} />
        <MetricPill label="Habits done" value={daily?.habitsCompletedCount ?? 0} />
        <MetricPill label="Tasks done" value={daily?.tasksCompletedCount ?? 0} />
      </View>

      {/* ── This week ────────────────────────────────────────── */}
      <AppText size="subheading" weight="bold" style={styles.sectionTitle}>This week</AppText>
      <View style={styles.pillRow}>
        <MetricPill label="Sessions" value={weekly?.totalPomodoroSessions ?? 0} />
        <MetricPill label="Focus mins" value={weekly?.totalFocusDuration ?? 0} />
        <MetricPill label="Habits done" value={weekly?.habitsCompletedCount ?? 0} />
      </View>

      {/* ── Daily breakdown (mini) ───────────────────────────── */}
      {weekly && weekly.dailyBreakdown.length > 0 && (
        <Card style={styles.breakdownCard}>
          {weekly.dailyBreakdown.map((day) => {
            const barWidth = weekly.totalFocusDuration > 0
              ? (day.totalFocusDuration / weekly.totalFocusDuration) * 100
              : 0;
            return (
              <View key={day.date} style={styles.breakdownRow}>
                <AppText size="small" muted style={styles.breakdownLabel}>
                  {day.date.slice(5)}
                </AppText>
                <View style={[styles.barTrack, { backgroundColor: t.colors.surfaceAlt }]}>
                  <View
                    style={[
                      styles.barFill,
                      { width: `${Math.max(barWidth, day.totalFocusDuration > 0 ? 4 : 0)}%`, backgroundColor: t.colors.accent },
                    ]}
                  />
                </View>
                <AppText size="small" style={[styles.breakdownValue, { color: t.colors.textMuted }]}>
                  {day.totalFocusDuration}m
                </AppText>
              </View>
            );
          })}
        </Card>
      )}

      {/* ── Analytics links ──────────────────────────────────── */}
      <AppText size="subheading" weight="bold" style={styles.sectionTitle}>Analytics</AppText>
      <View style={styles.navList}>
        <NavRow
          icon="trending-up-outline"
          title="Productivity Curve"
          subtitle="Focus & completions over time"
          onPress={() => navigation.navigate('StatsProductivity')}
        />
        <NavRow
          icon="pie-chart-outline"
          title="Focus Distribution"
          subtitle="By project and task"
          onPress={() => navigation.navigate('StatsFocusDistribution')}
        />
        <NavRow
          icon="checkmark-circle-outline"
          title="Completion Rates"
          subtitle="Tasks, habits, recurring — last 30 days"
          onPress={() => navigation.navigate('StatsCompletionRate')}
        />
        <NavRow
          icon="grid-outline"
          title="Heatmap"
          subtitle="Daily productivity score 0–100"
          onPress={() => navigation.navigate('StatsHeatmap')}
        />
        <NavRow
          icon="swap-horizontal-outline"
          title="Compare Periods"
          subtitle="Current vs previous period"
          onPress={() => navigation.navigate('StatsCompare')}
        />
        <NavRow
          icon="bulb-outline"
          title="Insights"
          subtitle="Streaks, best day, burnout risk"
          onPress={() => navigation.navigate('StatsInsights')}
        />
      </View>
    </ScrollView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  metricPill: {
    flex: 1,
    minWidth: 70,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    padding: theme.spacing.sm,
    alignItems: 'center',
    gap: 2,
  },
  breakdownCard: {
    gap: theme.spacing.xs,
    paddingVertical: theme.spacing.sm,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  breakdownLabel: {
    width: 42,
    textAlign: 'right',
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: theme.radius.pill,
  },
  breakdownValue: {
    width: 36,
    textAlign: 'right',
  },
  navList: {
    gap: theme.spacing.sm,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
  },
  navRowIcon: {
    width: 36,
    height: 36,
    borderRadius: theme.radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navRowText: {
    flex: 1,
    gap: 2,
  },
});
