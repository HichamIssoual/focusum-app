/**
 * StatsCompletionRateScreen
 *
 * Shows task, habit, and recurring-task completion rates for the last 30 days.
 * Uses GET /stats/completion-rate (fixed window, no filters).
 */
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { FullScreenLoader } from '@/components/FullScreenLoader';
import { useCompletionRate } from '@/hooks/useStats';
import { theme, useAppTheme } from '@/theme';

// ─── Arc gauge ───────────────────────────────────────────────────────────────

/** Simple horizontal progress bar used as a linear gauge. */
const PercentGauge = ({
  label,
  subtitle,
  value,
  color,
}: {
  label: string;
  subtitle: string;
  value: number;
  color: string;
}) => {
  const t = useAppTheme();
  const clamped = Math.min(100, Math.max(0, value));
  const textColor =
    clamped >= 70 ? t.colors.success :
    clamped >= 40 ? t.colors.warning :
    t.colors.danger;

  return (
    <Card style={styles.gaugeCard}>
      <View style={styles.gaugeHeader}>
        <View>
          <AppText weight="bold">{label}</AppText>
          <AppText muted size="small">{subtitle}</AppText>
        </View>
        <AppText size="heading" weight="bold" style={{ color: textColor }}>
          {clamped.toFixed(1)}%
        </AppText>
      </View>
      <View style={[styles.gaugeTrack, { backgroundColor: t.colors.surfaceAlt }]}>
        <View style={[styles.gaugeFill, { width: `${clamped}%`, backgroundColor: color }]} />
      </View>
      <View style={styles.gaugeTicks}>
        {[0, 25, 50, 75, 100].map((tick) => (
          <AppText key={tick} size="small" muted>{tick}</AppText>
        ))}
      </View>
    </Card>
  );
};

// ─── Screen ───────────────────────────────────────────────────────────────────

export const StatsCompletionRateScreen = () => {
  const { data, isLoading, isFetching, refetch } = useCompletionRate();
  const t = useAppTheme();

  if (isLoading) return <FullScreenLoader />;

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: t.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={t.colors.accent} />
      }
    >
      <AppText muted style={styles.windowNote}>
        Based on the last 30 days of activity.
      </AppText>

      <PercentGauge
        label="Task completion"
        subtitle="Tasks created vs completed"
        value={data?.taskCompletionRate ?? 0}
        color={t.colors.accent}
      />

      <PercentGauge
        label="Habit completion"
        subtitle="Due periods completed"
        value={data?.habitCompletionRate ?? 0}
        color={t.colors.purple}
      />

      <PercentGauge
        label="Recurring tasks"
        subtitle="Recurring occurrences completed"
        value={data?.recurringCompletionRate ?? 0}
        color={t.colors.success}
      />

      {/* ── Summary card ── */}
      {data && (
        <Card style={styles.summaryCard}>
          <AppText weight="bold" style={styles.summaryTitle}>Summary</AppText>
          <View style={styles.summaryRow}>
            {[
              { label: 'Tasks', value: data.taskCompletionRate, color: t.colors.accent },
              { label: 'Habits', value: data.habitCompletionRate, color: t.colors.purple },
              { label: 'Recurring', value: data.recurringCompletionRate, color: t.colors.success },
            ].map((item) => (
              <View key={item.label} style={styles.summaryStat}>
                <View style={[styles.summaryDot, { backgroundColor: item.color }]} />
                <AppText size="small" weight="bold">{item.value.toFixed(1)}%</AppText>
                <AppText size="small" muted>{item.label}</AppText>
              </View>
            ))}
          </View>
          <AppText muted size="small" style={styles.summaryNote}>
            {data.taskCompletionRate >= 70
              ? '🟢 Strong completion — keep it up!'
              : data.taskCompletionRate >= 40
              ? '🟡 Moderate completion — room to improve.'
              : '🔴 Low completion — consider reducing scope.'}
          </AppText>
        </Card>
      )}
    </ScrollView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  windowNote: {
    marginBottom: theme.spacing.xs,
    marginLeft: theme.spacing.xs,
  },
  gaugeCard: { gap: theme.spacing.sm },
  gaugeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  gaugeTrack: {
    height: 16,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
  },
  gaugeFill: {
    height: '100%',
    borderRadius: theme.radius.pill,
  },
  gaugeTicks: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryCard: { gap: theme.spacing.sm },
  summaryTitle: { marginBottom: theme.spacing.xs },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryStat: { alignItems: 'center', gap: 4 },
  summaryDot: { width: 12, height: 12, borderRadius: 6 },
  summaryNote: { textAlign: 'center', paddingTop: theme.spacing.sm },
});
