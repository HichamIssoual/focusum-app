/**
 * StatsInsightsScreen
 *
 * Displays insight metrics computed by the backend:
 *   • Most productive day of the week
 *   • Average daily focus (minutes)
 *   • Longest focus streak (days)
 *   • Current focus streak (days)
 *   • Burnout risk level: low | moderate | high
 *
 * Uses GET /stats/insights (last 30 days, no filter params).
 */
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { FullScreenLoader } from '@/components/FullScreenLoader';
import { useInsightsStats } from '@/hooks/useStats';
import { InsightsStats } from '@/types';
import { theme, useAppTheme } from '@/theme';

// ─── Insight card ─────────────────────────────────────────────────────────────

const InsightCard = ({
  icon,
  label,
  value,
  note,
  color,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  note?: string;
  color?: string;
}) => {
  const t = useAppTheme();
  return (
    <Card style={styles.insightCard}>
      <View style={[styles.iconBox, { backgroundColor: (color ?? t.colors.accent) + '22' }]}>
        <Ionicons name={icon} size={24} color={color ?? t.colors.accent} />
      </View>
      <View style={styles.insightText}>
        <AppText muted size="small">{label}</AppText>
        <AppText size="subheading" weight="bold" style={{ color: color ?? t.colors.text }}>
          {value}
        </AppText>
        {note ? <AppText muted size="small">{note}</AppText> : null}
      </View>
    </Card>
  );
};

// ─── Burnout risk block ───────────────────────────────────────────────────────

const BurnoutCard = ({ level }: { level: InsightsStats['burnoutRiskLevel'] }) => {
  const t = useAppTheme();

  const BURNOUT_META: Record<InsightsStats['burnoutRiskLevel'], {
    color: string;
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    note: string;
  }> = {
    low: {
      color: t.colors.success,
      icon: 'checkmark-circle-outline',
      title: 'Low risk',
      note: 'Your workload and focus rhythm look balanced.',
    },
    moderate: {
      color: t.colors.warning,
      icon: 'warning-outline',
      title: 'Moderate risk',
      note: 'Focus has spiked recently. Monitor task completion.',
    },
    high: {
      color: t.colors.danger,
      icon: 'alert-circle-outline',
      title: 'High risk',
      note: 'Intensity is very high with low conversion. Consider a lighter day.',
    },
  };

  const meta = BURNOUT_META[level];
  return (
    <Card style={[styles.burnoutCard, { borderColor: meta.color + '55' }]}>
      <View style={styles.burnoutHeader}>
        <Ionicons name={meta.icon} size={28} color={meta.color} />
        <View style={styles.burnoutText}>
          <AppText weight="bold">Burnout risk</AppText>
          <AppText size="subheading" weight="bold" style={{ color: meta.color }}>
            {meta.title}
          </AppText>
        </View>
        <View style={[styles.levelBadge, { backgroundColor: meta.color }]}>
          <AppText size="small" weight="bold" style={{ color: t.colors.text }}>
            {level.toUpperCase()}
          </AppText>
        </View>
      </View>
      <AppText muted size="small">{meta.note}</AppText>
    </Card>
  );
};

// ─── Screen ───────────────────────────────────────────────────────────────────

export const StatsInsightsScreen = () => {
  const t = useAppTheme();
  const { data, isLoading, isFetching, refetch } = useInsightsStats();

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
        Calculated from the last 30 days of activity.
      </AppText>

      {/* ── Burnout risk ── */}
      {data && <BurnoutCard level={data.burnoutRiskLevel} />}

      {/* ── Insight cards ── */}
      <InsightCard
        icon="calendar-outline"
        label="Most productive day"
        value={data?.mostProductiveDayOfWeek ?? '—'}
        note="Day of week with the highest avg productivity score"
      />

      <InsightCard
        icon="time-outline"
        label="Average daily focus"
        value={data ? `${data.averageFocusPerDay.toFixed(1)} min` : '—'}
        note="Average across the last 30 days"
        color={t.colors.purple}
      />

      {/* ── Streaks ── */}
      <Card style={styles.streakCard}>
        <AppText weight="bold" style={styles.streakTitle}>Focus streaks</AppText>
        <View style={styles.streakRow}>
          <View style={styles.streakStat}>
            <Ionicons name="flame-outline" size={28} color={t.colors.accent} />
            <AppText size="heading" weight="bold" style={{ color: t.colors.accent }}>
              {data?.currentFocusStreak ?? 0}
            </AppText>
            <AppText muted size="small">Current streak</AppText>
            <AppText muted size="small">consecutive days</AppText>
          </View>
          <View style={[styles.streakDivider, { backgroundColor: t.colors.border }]} />
          <View style={styles.streakStat}>
            <Ionicons name="trophy-outline" size={28} color={t.colors.warning} />
            <AppText size="heading" weight="bold" style={{ color: t.colors.warning }}>
              {data?.longestFocusStreak ?? 0}
            </AppText>
            <AppText muted size="small">Longest streak</AppText>
            <AppText muted size="small">all time</AppText>
          </View>
        </View>
      </Card>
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
  insightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightText: { flex: 1, gap: 2 },
  burnoutCard: {
    gap: theme.spacing.sm,
    borderWidth: 2,
  },
  burnoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  burnoutText: { flex: 1, gap: 2 },
  levelBadge: {
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
  },
  streakCard: { gap: theme.spacing.md },
  streakTitle: { marginBottom: theme.spacing.xs },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakStat: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  streakDivider: {
    width: 1,
    height: 80,
  },
});
