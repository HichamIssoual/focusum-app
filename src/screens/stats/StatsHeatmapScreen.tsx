/**
 * StatsHeatmapScreen
 *
 * Calendar-style heatmap of daily productivity score (0–100).
 * Columns = weeks (Mon → Sun), horizontally scrollable.
 * Uses GET /stats/heatmap?from&to (default 90 days).
 */
import { useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { FullScreenLoader } from '@/components/FullScreenLoader';
import { PrimaryButton } from '@/components/PrimaryButton';
import { AppDatePicker } from '@/components/ui/AppDatePicker';
import { useHeatmapStats } from '@/hooks/useStats';
import { HeatmapPoint } from '@/types';
import { toISODate } from '@/utils/date';
import { theme, useAppTheme } from '@/theme';

// ─── Colour scale ─────────────────────────────────────────────────────────────

const scoreToColorFn = (surfaceAlt: string, accent: string) => (score: number): string => {
  if (score <= 0) return surfaceAlt;
  if (score < 20) return accent + '33';
  if (score < 40) return accent + '66';
  if (score < 60) return accent + '99';
  if (score < 80) return accent + 'cc';
  return accent;
};

const CELL = 16;
const GAP = 4;
const DAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// ─── Group points into week columns (Mon first) ───────────────────────────────

const groupIntoWeeks = (points: HeatmapPoint[]): Array<Array<HeatmapPoint | null>> => {
  if (points.length === 0) return [];

  // Pad start so first week aligns to Monday (getUTCDay() 1=Mon)
  const first = new Date(`${points[0].date}T00:00:00.000Z`);
  const firstWeekday = ((first.getUTCDay() + 6) % 7); // 0=Mon, 6=Sun

  const padded: Array<HeatmapPoint | null> = [
    ...Array<null>(firstWeekday).fill(null),
    ...points,
  ];

  const weeks: Array<Array<HeatmapPoint | null>> = [];
  for (let i = 0; i < padded.length; i += 7) {
    const week = padded.slice(i, i + 7);
    // Fill remaining cells in last week
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  return weeks;
};

// ─── Screen ───────────────────────────────────────────────────────────────────

export const StatsHeatmapScreen = () => {
  const today = toISODate(new Date());
  const default90DaysAgo = toISODate(new Date(Date.now() - 89 * 24 * 60 * 60 * 1000));
  const t = useAppTheme();
  const scoreToColor = scoreToColorFn(t.colors.surfaceAlt, t.colors.accent);

  const [fromDate, setFromDate] = useState<Date | null>(
    new Date(Date.now() - 89 * 24 * 60 * 60 * 1000),
  );
  const [toDate, setToDate] = useState<Date | null>(new Date());
  const [appliedFrom, setAppliedFrom] = useState(default90DaysAgo);
  const [appliedTo, setAppliedTo] = useState(today);
  const [selected, setSelected] = useState<HeatmapPoint | null>(null);

  const { data, isLoading, isFetching, refetch } = useHeatmapStats({
    from: appliedFrom,
    to: appliedTo,
  });

  if (isLoading) return <FullScreenLoader />;

  const points = data ?? [];
  const weeks = groupIntoWeeks(points);

  const maxScore = points.reduce((m, p) => Math.max(m, p.productivityScore), 0);
  const totalFocusMins = points.reduce((s, p) => s + p.focusMinutes, 0);
  const activeDays = points.filter((p) => p.productivityScore > 0).length;

  const handleApply = () => {
    if (fromDate) setAppliedFrom(toISODate(fromDate));
    if (toDate) setAppliedTo(toISODate(toDate));
    setSelected(null);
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
      {/* ── Date filter ── */}
      <Card style={styles.filterCard}>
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

      {/* ── Summary ── */}
      <View style={styles.summaryRow}>
        <Card style={styles.summaryPill}>
          <AppText weight="bold">{activeDays}</AppText>
          <AppText muted size="small">Active days</AppText>
        </Card>
        <Card style={styles.summaryPill}>
          <AppText weight="bold">{totalFocusMins}</AppText>
          <AppText muted size="small">Focus mins</AppText>
        </Card>
        <Card style={styles.summaryPill}>
          <AppText weight="bold">{maxScore.toFixed(0)}</AppText>
          <AppText muted size="small">Peak score</AppText>
        </Card>
      </View>

      {/* ── Heatmap grid ── */}
      <Card style={styles.heatmapCard}>
        <AppText weight="medium" style={styles.heatmapTitle}>Daily productivity score</AppText>
        {/* Day labels */}
        <View style={styles.dayLabels}>
          {DAY_LABELS.map((d) => (
            <AppText key={d} size="small" muted style={styles.dayLabel}>{d}</AppText>
          ))}
        </View>
        {/* Grid: horizontal scroll so many weeks fit */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.grid}>
            {weeks.map((week, wi) => (
              <View key={wi} style={styles.weekColumn}>
                {week.map((pt, di) => (
                  <TouchableOpacity
                    key={di}
                    activeOpacity={pt ? 0.6 : 1}
                    onPress={() => pt && setSelected(pt)}
                    style={[
                      styles.cell,
                      { backgroundColor: pt ? scoreToColor(pt.productivityScore) : 'transparent' },
                      selected?.date === pt?.date && { borderWidth: 2, borderColor: t.colors.text },
                    ]}
                  />
                ))}
              </View>
            ))}
          </View>
        </ScrollView>

        {/* ── Legend ── */}
        <View style={styles.legend}>
          <AppText size="small" muted>Low</AppText>
          {[0, 20, 40, 60, 80, 100].map((s) => (
            <View
              key={s}
              style={[styles.legendCell, { backgroundColor: scoreToColor(s) }]}
            />
          ))}
          <AppText size="small" muted>High</AppText>
        </View>
      </Card>

      {/* ── Selected day detail ── */}
      {selected && (
        <Card style={styles.detailCard}>
          <AppText weight="bold" style={styles.detailDate}>{selected.date}</AppText>
          <View style={styles.detailRow}>
            <View style={styles.detailStat}>
              <AppText weight="bold" size="subheading">{selected.productivityScore.toFixed(0)}</AppText>
              <AppText muted size="small">Score</AppText>
            </View>
            <View style={styles.detailStat}>
              <AppText weight="bold" size="subheading">{selected.focusMinutes}</AppText>
              <AppText muted size="small">Focus mins</AppText>
            </View>
            <View style={styles.detailStat}>
              <AppText weight="bold" size="subheading">{selected.sessionsCount}</AppText>
              <AppText muted size="small">Sessions</AppText>
            </View>
          </View>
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
  summaryRow: { flexDirection: 'row', gap: theme.spacing.sm },
  summaryPill: { flex: 1, alignItems: 'center', gap: 2 },
  heatmapCard: { gap: theme.spacing.sm },
  heatmapTitle: { marginBottom: theme.spacing.xs },
  dayLabels: {
    flexDirection: 'column',
    position: 'absolute',
    left: theme.spacing.md,
    top: 46,
  },
  dayLabel: {
    height: CELL + GAP,
    lineHeight: CELL,
    fontSize: 10,
    width: 28,
  },
  grid: {
    flexDirection: 'row',
    gap: GAP,
    marginLeft: 30,
  },
  weekColumn: {
    flexDirection: 'column',
    gap: GAP,
    width: CELL,
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: 3,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: theme.spacing.xs,
  },
  legendCell: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
  detailCard: { gap: theme.spacing.sm },
  detailDate: { marginBottom: theme.spacing.xs },
  detailRow: { flexDirection: 'row', justifyContent: 'space-around' },
  detailStat: { alignItems: 'center', gap: 2 },
});
