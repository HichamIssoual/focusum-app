/**
 * StatsFocusDistributionScreen
 *
 * Shows where focus time went — broken down by project and by task.
 * Uses GET /stats/focus-distribution (no filters; returns all-time data).
 */
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { PieChart } from 'react-native-gifted-charts';
import { Dimensions } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { FullScreenLoader } from '@/components/FullScreenLoader';
import { useFocusDistribution } from '@/hooks/useStats';
import { theme, useAppTheme } from '@/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const PIE_SIZE = Math.min(SCREEN_WIDTH * 0.55, 200);

// ─── Horizontal proportion bar for ranked list ───────────────────────────────

const ProportionBar = ({
  label,
  value,
  maxValue,
  color,
  rank,
}: {
  label: string;
  value: number;
  maxValue: number;
  color: string;
  rank: number;
}) => {
  const t = useAppTheme();
  const pct = maxValue > 0 ? (value / maxValue) * 100 : 0;
  return (
    <View style={barStyles.row}>
      <AppText size="small" muted style={barStyles.rank}>{rank}</AppText>
      <View style={barStyles.labelWrap}>
        <AppText size="small" weight="medium" numberOfLines={1}>{label}</AppText>
        <View style={[barStyles.track, { backgroundColor: t.colors.surfaceAlt }]}>
          <View style={[barStyles.fill, { width: `${Math.max(pct, value > 0 ? 2 : 0)}%`, backgroundColor: color }]} />
        </View>
      </View>
      <AppText size="small" muted style={barStyles.value}>{value}m</AppText>
    </View>
  );
};

const barStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm },
  rank: { width: 18, textAlign: 'right' },
  labelWrap: { flex: 1, gap: 4 },
  track: {
    height: 8,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: theme.radius.pill },
  value: { width: 40, textAlign: 'right' },
});

// ─── Screen ───────────────────────────────────────────────────────────────────

export const StatsFocusDistributionScreen = () => {
  const t = useAppTheme();
  const { data, isLoading, isFetching, refetch } = useFocusDistribution();

  // Cycle through distinct accent-adjacent colours for slices
  const SLICE_COLORS = [
    t.colors.accent,
    t.colors.purple,
    t.colors.success,
    t.colors.warning,
    t.colors.danger,
    t.colors.accentSoft,
    '#38bdf8',
    '#fb7185',
  ];

  if (isLoading) return <FullScreenLoader />;

  const byProject = data?.byProject ?? [];
  const byTask = data?.byTask ?? [];
  const isEmpty = byProject.length === 0 && byTask.length === 0;

  if (isEmpty) {
    return (
      <ScrollView
        contentContainerStyle={styles.emptyContainer}
        refreshControl={
          <RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={t.colors.accent} />
        }
      >
        <EmptyState message="No focus sessions linked to tasks yet." />
      </ScrollView>
    );
  }

  // Build PieChart data from byProject
  const totalProjectMinutes = byProject.reduce((s, p) => s + p.focusMinutes, 0);
  const maxProjectMinutes = byProject[0]?.focusMinutes ?? 0;
  const maxTaskMinutes = byTask[0]?.focusMinutes ?? 0;

  const pieData = byProject.slice(0, 8).map((p, i) => ({
    value: p.focusMinutes,
    color: SLICE_COLORS[i % SLICE_COLORS.length],
    text: `${Math.round((p.focusMinutes / totalProjectMinutes) * 100)}%`,
  }));

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: t.colors.background }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={t.colors.accent} />
      }
    >
      {/* ── By project ── */}
      {byProject.length > 0 && (
        <Card style={styles.section}>
          <AppText size="subheading" weight="bold" style={styles.cardTitle}>
            By project
          </AppText>
          {/* Pie chart */}
          <View style={styles.pieWrapper}>
            <PieChart
              data={pieData}
              radius={PIE_SIZE / 2}
              innerRadius={PIE_SIZE / 3.5}
              textColor={t.colors.text}
              textSize={12}
              strokeWidth={2}
              strokeColor={t.colors.background}
              centerLabelComponent={() => (
                <View style={styles.pieCenter}>
                  <AppText weight="bold">{totalProjectMinutes}</AppText>
                  <AppText muted size="small">mins</AppText>
                </View>
              )}
            />
          </View>
          {/* Legend */}
          <View style={styles.legendRow}>
            {byProject.slice(0, 8).map((p, i) => (
              <View key={p.projectId ?? i} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: SLICE_COLORS[i % SLICE_COLORS.length] }]} />
                <AppText size="small" muted numberOfLines={1} style={styles.legendLabel}>
                  {p.projectName}
                </AppText>
              </View>
            ))}
          </View>
          {/* Proportion bars */}
          <View style={styles.barsGap}>
            {byProject.map((p, i) => (
              <ProportionBar
                key={p.projectId ?? i}
                rank={i + 1}
                label={p.projectName}
                value={p.focusMinutes}
                maxValue={maxProjectMinutes}
                color={SLICE_COLORS[i % SLICE_COLORS.length]}
              />
            ))}
          </View>
        </Card>
      )}

      {/* ── By task ── */}
      {byTask.length > 0 && (
        <Card style={styles.section}>
          <AppText size="subheading" weight="bold" style={styles.cardTitle}>
            By task
          </AppText>
          <View style={styles.barsGap}>
            {byTask.map((task, i) => (
              <ProportionBar
                key={task.taskId}
                rank={i + 1}
                label={task.taskTitle}
                value={task.focusMinutes}
                maxValue={maxTaskMinutes}
                color={SLICE_COLORS[i % SLICE_COLORS.length]}
              />
            ))}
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
  emptyContainer: {
    flex: 1,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.lg,
  },
  section: { gap: theme.spacing.md },
  cardTitle: { marginBottom: theme.spacing.xs },
  pieWrapper: { alignItems: 'center', marginVertical: theme.spacing.sm },
  pieCenter: { alignItems: 'center' },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendLabel: { maxWidth: 100 },
  barsGap: { gap: theme.spacing.sm },
});
