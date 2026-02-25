/**
 * StatsProductivityScreen — Productivity Curve
 *
 * Shows a bar chart of focus minutes per period (day / week / month) over a
 * custom date range. Uses GET /stats/productivity.
 */
import { useState } from 'react';
import { Dimensions, RefreshControl, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { AppDatePicker } from '@/components/ui/AppDatePicker';
import { useProductivityStats } from '@/hooks/useStats';
import { toISODate } from '@/utils/date';
import { theme, useAppTheme } from '@/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const CHART_WIDTH = SCREEN_WIDTH - theme.spacing.md * 4;

const GRANULARITIES = ['day', 'week', 'month'] as const;
type Granularity = (typeof GRANULARITIES)[number];

// ─── Chip selector ────────────────────────────────────────────────────────────

const GranularityChip = ({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) => {
  const t = useAppTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, { borderColor: active ? t.colors.accent : t.colors.border, backgroundColor: active ? t.colors.accent : undefined }]}
      activeOpacity={0.75}
    >
      <AppText size="small" weight={active ? 'bold' : 'regular'} style={active ? { color: t.colors.text } : {}}>
        {label.charAt(0).toUpperCase() + label.slice(1)}
      </AppText>
    </TouchableOpacity>
  );
};

// ─── Screen ───────────────────────────────────────────────────────────────────

export const StatsProductivityScreen = () => {
  const t = useAppTheme();
  const today = toISODate(new Date());
  const default30DaysAgo = toISODate(new Date(Date.now() - 29 * 24 * 60 * 60 * 1000));

  const [granularity, setGranularity] = useState<Granularity>('day');
  const [fromDate, setFromDate] = useState<Date | null>(
    new Date(Date.now() - 29 * 24 * 60 * 60 * 1000),
  );
  const [toDate, setToDate] = useState<Date | null>(new Date());
  const [appliedFrom, setAppliedFrom] = useState(default30DaysAgo);
  const [appliedTo, setAppliedTo] = useState(today);
  const [appliedGranularity, setAppliedGranularity] = useState<Granularity>('day');

  const { data, isFetching, refetch } = useProductivityStats({
    from: appliedFrom,
    to: appliedTo,
    granularity: appliedGranularity,
  });

  const series = data?.series ?? [];

  // Map to BarChart format — show at most 30 bars for legibility
  const MAX_BARS = 30;
  const visible = series.length > MAX_BARS ? series.slice(-MAX_BARS) : series;
  const barData = visible.map((pt) => ({
    value: pt.focusMinutes,
    label: pt.date.slice(5), // MM-DD
    frontColor: t.colors.accent,
    topLabelComponent: undefined,
  }));

  const handleApply = () => {
    if (fromDate) setAppliedFrom(toISODate(fromDate));
    if (toDate) setAppliedTo(toISODate(toDate));
    setAppliedGranularity(granularity);
  };

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: t.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={t.colors.accent} />
      }
    >
      {/* ── Granularity ── */}
      <Card style={styles.filterCard}>
        <AppText weight="medium" style={styles.filterLabel}>Granularity</AppText>
        <View style={styles.chipRow}>
          {GRANULARITIES.map((g) => (
            <GranularityChip
              key={g}
              label={g}
              active={granularity === g}
              onPress={() => setGranularity(g)}
            />
          ))}
        </View>

        {/* ── Date range ── */}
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
        <PrimaryButton title="Apply" onPress={handleApply} />
      </Card>

      {/* ── Bar chart ── */}
      {barData.length > 0 ? (
        <Card style={styles.chartCard}>
          <AppText weight="medium" style={styles.chartTitle}>Focus minutes</AppText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <BarChart
              data={barData}
              width={Math.max(CHART_WIDTH, barData.length * 28)}
              height={180}
              barWidth={20}
              spacing={8}
              noOfSections={4}
              barBorderRadius={4}
              yAxisTextStyle={{ color: t.colors.textMuted, fontSize: 11 }}
              xAxisLabelTextStyle={{ color: t.colors.textMuted, fontSize: 10 }}
              backgroundColor={t.colors.surface}
              rulesColor={t.colors.border}
              yAxisColor={t.colors.border}
              xAxisColor={t.colors.border}
              hideRules={false}
            />
          </ScrollView>
          <AppText muted size="small">
            {series.length} data points · {data?.granularity ?? ''} granularity
          </AppText>
        </Card>
      ) : (
        <Card>
          <AppText muted style={{ textAlign: 'center' }}>No data for this range.</AppText>
        </Card>
      )}

      {/* ── Numeric table ── */}
      {visible.length > 0 && (
        <Card style={styles.tableCard}>
          <AppText weight="medium" style={styles.tableTitle}>Details</AppText>
          {/* Header */}
          <View style={[styles.tableRow, { borderBottomColor: t.colors.accent + '55' }]}>
            <AppText size="small" weight="bold" style={styles.tableDate}>Date</AppText>
            <AppText size="small" weight="bold" style={styles.tableNum}>Mins</AppText>
            <AppText size="small" weight="bold" style={styles.tableNum}>Sessions</AppText>
            <AppText size="small" weight="bold" style={styles.tableNum}>Tasks</AppText>
            <AppText size="small" weight="bold" style={styles.tableNum}>Habits</AppText>
          </View>
          {[...visible].reverse().map((pt) => (
            <View key={pt.date} style={[styles.tableRow, { borderBottomColor: t.colors.border }]}>
              <AppText size="small" muted style={styles.tableDate}>{pt.date}</AppText>
              <AppText size="small" style={styles.tableNum}>{pt.focusMinutes}</AppText>
              <AppText size="small" style={styles.tableNum}>{pt.sessionsCount}</AppText>
              <AppText size="small" style={styles.tableNum}>{pt.tasksCompleted}</AppText>
              <AppText size="small" style={styles.tableNum}>{pt.habitsCompleted}</AppText>
            </View>
          ))}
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
  filterLabel: { marginBottom: theme.spacing.xs },
  chipRow: { flexDirection: 'row', gap: theme.spacing.sm },
  chip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
  },
  dateRow: { flexDirection: 'row', gap: theme.spacing.sm },
  dateField: { flex: 1 },
  chartCard: { gap: theme.spacing.sm },
  chartTitle: { marginBottom: theme.spacing.xs },
  tableCard: { gap: theme.spacing.xs },
  tableTitle: { marginBottom: theme.spacing.xs },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  tableDate: { flex: 2 },
  tableNum: { flex: 1, textAlign: 'right' },
});
