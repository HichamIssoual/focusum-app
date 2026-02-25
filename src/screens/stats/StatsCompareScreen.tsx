/**
 * StatsCompareScreen — Compare two productivity periods
 *
 * Defaults to current 30 days vs previous 30 days.
 * Users can override both periods with date pickers.
 * Uses GET /stats/compare?from&to&compareFrom&compareTo.
 */
import { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { AppDatePicker } from '@/components/ui/AppDatePicker';
import { useCompareStats } from '@/hooks/useStats';
import { DeltaMetric, PeriodTotals } from '@/types';
import { toISODate } from '@/utils/date';
import { theme, useAppTheme } from '@/theme';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const sign = (v: number) => (v > 0 ? '+' : v < 0 ? '' : '');

const DeltaBadge = ({ delta }: { delta: DeltaMetric }) => {
  const t = useAppTheme();
  const iconName: keyof typeof Ionicons.glyphMap =
    delta.value > 0 ? 'arrow-up' : delta.value < 0 ? 'arrow-down' : 'remove';
  const color =
    delta.value > 0 ? t.colors.success :
    delta.value < 0 ? t.colors.danger :
    t.colors.textMuted;

  return (
    <View style={[badgeStyles.container, { backgroundColor: color + '22' }]}>
      <Ionicons name={iconName} size={12} color={color} />
      <AppText size="small" weight="bold" style={{ color }}>
        {sign(delta.value)}{delta.value.toFixed(1)} ({sign(delta.percentage)}{delta.percentage.toFixed(1)}%)
      </AppText>
    </View>
  );
};

const badgeStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    alignSelf: 'flex-start',
  },
});

// ─── Metric comparison row ────────────────────────────────────────────────────

const CompareRow = ({
  label,
  currentValue,
  previousValue,
  delta,
  unit,
}: {
  label: string;
  currentValue: number;
  previousValue: number;
  delta: DeltaMetric;
  unit?: string;
}) => (
  <View style={rowStyles.row}>
    <AppText muted size="small" style={rowStyles.label}>{label}</AppText>
    <View style={rowStyles.values}>
      <View style={rowStyles.valueBlock}>
        <AppText weight="bold">{currentValue}{unit}</AppText>
        <AppText muted size="small">Current</AppText>
      </View>
      <AppText muted>vs</AppText>
      <View style={rowStyles.valueBlock}>
        <AppText weight="medium">{previousValue}{unit}</AppText>
        <AppText muted size="small">Previous</AppText>
      </View>
      <DeltaBadge delta={delta} />
    </View>
  </View>
);

const rowStyles = StyleSheet.create({
  row: { gap: theme.spacing.xs },
  label: { marginBottom: 2 },
  values: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flexWrap: 'wrap',
  },
  valueBlock: { alignItems: 'center', minWidth: 56 },
});

// ─── Screen ───────────────────────────────────────────────────────────────────

export const StatsCompareScreen = () => {
  const t = useAppTheme();
  const today = toISODate(new Date());
  const thirtyAgo = toISODate(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000));
  const sixtyAgo = toISODate(new Date(Date.now() - 59 * 24 * 60 * 60 * 1000));

  // Current period defaults (Date state for pickers)
  const [fromDate, setFromDate] = useState<Date | null>(
    new Date(Date.now() - 29 * 24 * 60 * 60 * 1000),
  );
  const [toDate, setToDate] = useState<Date | null>(new Date());
  // Previous period defaults
  const [compareFromDate, setCompareFromDate] = useState<Date | null>(
    new Date(Date.now() - 59 * 24 * 60 * 60 * 1000),
  );
  const [compareToDate, setCompareToDate] = useState<Date | null>(
    new Date(Date.now() - 29 * 24 * 60 * 60 * 1000),
  );

  // Applied (submitted) params
  const [params, setParams] = useState({ from: thirtyAgo, to: today, compareFrom: sixtyAgo, compareTo: thirtyAgo });

  const { data, isFetching, isLoading, refetch } = useCompareStats(params);

  const handleApply = () => {
    setParams({
      from: fromDate ? toISODate(fromDate) : thirtyAgo,
      to: toDate ? toISODate(toDate) : today,
      compareFrom: compareFromDate ? toISODate(compareFromDate) : sixtyAgo,
      compareTo: compareToDate ? toISODate(compareToDate) : thirtyAgo,
    });
  };

  const renderTotals = (totals: PeriodTotals) => (
    <View style={styles.totalsRow}>
      {[
        { label: 'Focus mins', value: totals.focusMinutes },
        { label: 'Sessions', value: totals.sessionsCount },
        { label: 'Tasks', value: totals.tasksCompleted },
        { label: 'Habits', value: totals.habitsCompleted },
      ].map((m) => (
        <View key={m.label} style={styles.totalPill}>
          <AppText weight="bold" size="subheading">{m.value}</AppText>
          <AppText muted size="small">{m.label}</AppText>
        </View>
      ))}
    </View>
  );

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: t.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isFetching}
          onRefresh={refetch}
          tintColor={t.colors.accent}
        />
      }
    >
      {/* ── Period pickers ── */}
      <Card style={styles.filterCard}>
        <AppText weight="medium">Current period</AppText>
        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            <AppDatePicker
              label="From"
              value={fromDate}
              onChange={(d) => setFromDate(d && !isNaN(d.getTime()) ? d : null)}
            />
          </View>
          <View style={styles.dateField}>
            <AppDatePicker
              label="To"
              value={toDate}
              onChange={(d) => setToDate(d && !isNaN(d.getTime()) ? d : null)}
            />
          </View>
        </View>
        <AppText weight="medium" style={{ marginTop: theme.spacing.sm }}>Compare to</AppText>
        <View style={styles.dateRow}>
          <View style={styles.dateField}>
            <AppDatePicker
              label="From"
              value={compareFromDate}
              onChange={(d) => setCompareFromDate(d && !isNaN(d.getTime()) ? d : null)}
            />
          </View>
          <View style={styles.dateField}>
            <AppDatePicker
              label="To"
              value={compareToDate}
              onChange={(d) => setCompareToDate(d && !isNaN(d.getTime()) ? d : null)}
            />
          </View>
        </View>
        <PrimaryButton title="Compare" onPress={handleApply} loading={isLoading} />
      </Card>

      {/* ── Current period summary ── */}
      {data && (
        <>
          <Card style={styles.periodCard}>
            <View style={styles.periodHeader}>
              <View style={[styles.periodDot, { backgroundColor: t.colors.accent }]} />
              <AppText weight="bold">Current  </AppText>
              <AppText muted size="small">
                {data.current.range.from} → {data.current.range.to}
              </AppText>
            </View>
            {renderTotals(data.current.totals)}
          </Card>

          <Card style={styles.periodCard}>
            <View style={styles.periodHeader}>
              <View style={[styles.periodDot, { backgroundColor: t.colors.textMuted }]} />
              <AppText weight="bold">Previous  </AppText>
              <AppText muted size="small">
                {data.previous.range.from} → {data.previous.range.to}
              </AppText>
            </View>
            {renderTotals(data.previous.totals)}
          </Card>

          {/* ── Delta metrics ── */}
          <Card style={styles.deltaCard}>
            <AppText size="subheading" weight="bold" style={styles.deltaTitle}>
              Δ Changes
            </AppText>
            <CompareRow
              label="Focus minutes"
              currentValue={data.current.totals.focusMinutes}
              previousValue={data.previous.totals.focusMinutes}
              delta={data.delta.focusMinutes}
              unit="m"
            />
            <View style={[styles.divider, { backgroundColor: t.colors.border }]} />
            <CompareRow
              label="Sessions"
              currentValue={data.current.totals.sessionsCount}
              previousValue={data.previous.totals.sessionsCount}
              delta={data.delta.sessionsCount}
            />
            <View style={[styles.divider, { backgroundColor: t.colors.border }]} />
            <CompareRow
              label="Tasks completed"
              currentValue={data.current.totals.tasksCompleted}
              previousValue={data.previous.totals.tasksCompleted}
              delta={data.delta.tasksCompleted}
            />
            <View style={[styles.divider, { backgroundColor: t.colors.border }]} />
            <CompareRow
              label="Habits completed"
              currentValue={data.current.totals.habitsCompleted}
              previousValue={data.previous.totals.habitsCompleted}
              delta={data.delta.habitsCompleted}
            />
            <View style={[styles.divider, { backgroundColor: t.colors.border }]} />
            <CompareRow
              label="Productivity score"
              currentValue={data.current.totals.productivityScore}
              previousValue={data.previous.totals.productivityScore}
              delta={data.delta.productivityScore}
            />
          </Card>
        </>
      )}

      {!data && !isLoading && (
        <Card>
          <AppText muted style={{ textAlign: 'center' }}>
            Select date ranges above and tap Compare.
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
  filterCard: { gap: theme.spacing.sm },
  dateRow: { flexDirection: 'row', gap: theme.spacing.sm },
  dateField: { flex: 1 },
  periodCard: { gap: theme.spacing.sm },
  periodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  periodDot: { width: 10, height: 10, borderRadius: 5 },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  totalPill: { alignItems: 'center', gap: 2 },
  deltaCard: { gap: theme.spacing.md },
  deltaTitle: { marginBottom: theme.spacing.xs },
  divider: {
    height: 1,
  },
});
