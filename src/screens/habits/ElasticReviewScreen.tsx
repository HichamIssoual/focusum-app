import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AppBadge } from '@/components/ui/AppBadge';
import { useElasticReview } from '@/hooks/useHabits';
import { HabitsStackParamList } from '@/navigation/MainTabs';
import { ElasticReviewEntry } from '@/types';
import { formatDate } from '@/utils/date';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<HabitsStackParamList, 'ElasticReview'>;

export const ElasticReviewScreen = ({ route }: Props) => {
  const { habitId } = route.params;
  const [days, setDays] = useState('14');
  const t = useAppTheme();

  const daysNum = parseInt(days, 10) || 14;
  const {
    data: review,
    isLoading,
    isFetching,
    refetch,
  } = useElasticReview(habitId, { days: daysNum });

  const recTone: 'success' | 'warning' | 'danger' =
    review?.recommendation === 'balanced'
      ? 'success'
      : review?.recommendation?.startsWith('too easy')
        ? 'warning'
        : 'danger';

  const recIcon =
    recTone === 'success'
      ? 'check-circle-outline'
      : recTone === 'warning'
        ? 'alert-outline'
        : 'arrow-up-bold-outline';

  return (
    <AppScreen
      scroll
      refreshing={isFetching}
      onRefresh={() => refetch()}
    >
      {/* Days input */}
      <View style={styles.daysRow}>
        <AppTextInput
          label="Review window (days)"
          value={days}
          onChangeText={setDays}
          keyboardType="number-pad"
          placeholder="14"
        />
      </View>

      {isLoading && (
        <View style={styles.emptyContainer}>
          <AppText muted>Loading review…</AppText>
        </View>
      )}

      {!isLoading && !review && (
        <View style={styles.emptyContainer}>
          <MaterialCommunityIcons
            name="chart-line-variant"
            size={48}
            color={t.colors.textSubtle}
          />
          <AppText muted style={{ marginTop: t.spacing.xs }}>
            No review data available
          </AppText>
        </View>
      )}

      {review && (
        <View style={{ gap: t.spacing.md }}>
          {/* Summary stats */}
          <AppCard padded>
            <View style={styles.statRow}>
              <StatBox
                icon="calendar-range"
                label="Review days"
                value={String(review.reviewDays)}
              />
              <StatBox
                icon="star-outline"
                label="Avg pts / day"
                value={String(review.averagePoints)}
                color={t.colors.accent}
              />
              <StatBox
                icon="calendar-remove-outline"
                label="Missed"
                value={String(review.missedDays)}
                color={review.missedDays > 0 ? t.colors.danger : t.colors.success}
              />
            </View>
            <View style={styles.windowRow}>
              <AppText muted size="small">
                {formatDate(review.windowStartDate)} → {formatDate(review.windowEndDate)}
              </AppText>
            </View>
          </AppCard>

          {/* Recommendation */}
          <AppCard padded style={{ borderLeftWidth: 3, borderLeftColor: t.colors[recTone] }}>
            <View style={[styles.recRow, { gap: t.spacing.sm }]}>
              <MaterialCommunityIcons
                name={recIcon as any}
                size={24}
                color={t.colors[recTone]}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <AppText size="small" muted>Recommendation</AppText>
                <AppText weight="bold" style={{ textTransform: 'capitalize', color: t.colors[recTone] }}>
                  {review.recommendation}
                </AppText>
              </View>
            </View>
          </AppCard>

          {/* Level distribution */}
          {review.levelDistribution.length > 0 && (
            <View style={{ gap: t.spacing.sm }}>
              <AppText weight="medium">Level distribution</AppText>
              {review.levelDistribution.map((entry) => (
                <DistributionBar
                  key={entry.key}
                  entry={entry}
                  maxCount={Math.max(...review.levelDistribution.map((e) => e.count))}
                  color={t.colors.accent}
                />
              ))}
            </View>
          )}

          {/* Sub-habit usage */}
          {review.subHabitUsage.length > 0 && (
            <View style={{ gap: t.spacing.sm }}>
              <AppText weight="medium">Sub-habit usage</AppText>
              {review.subHabitUsage.map((entry) => (
                <DistributionBar
                  key={entry.key}
                  entry={entry}
                  maxCount={Math.max(...review.subHabitUsage.map((e) => e.count))}
                  color={t.colors.purple}
                />
              ))}
            </View>
          )}
        </View>
      )}
    </AppScreen>
  );
};

// ─── Sub-components ───────────────────────────────────────────────────────────
const StatBox = ({
  icon,
  label,
  value,
  color,
}: {
  icon: string;
  label: string;
  value: string;
  color?: string;
}) => {
  const t = useAppTheme();
  const c = color ?? t.colors.text;
  return (
    <View style={styles.statBox}>
      <MaterialCommunityIcons name={icon as any} size={20} color={c} />
      <AppText size="subheading" weight="bold" style={{ color: c }}>
        {value}
      </AppText>
      <AppText muted size="small">{label}</AppText>
    </View>
  );
};

const DistributionBar = ({
  entry,
  maxCount,
  color,
}: {
  entry: ElasticReviewEntry;
  maxCount: number;
  color: string;
}) => {
  const t = useAppTheme();
  const pct = maxCount > 0 ? (entry.count / maxCount) * 100 : 0;

  return (
    <AppCard padded style={{ gap: 4 }}>
      <View style={styles.barHeader}>
        <AppText size="small" weight="medium" style={{ flex: 1 }}>
          {entry.key}
        </AppText>
        <AppBadge label={`${entry.count}×`} tone="accent" />
      </View>
      <View style={[styles.barTrack, { backgroundColor: t.colors.surfaceAlt }]}>
        <View
          style={[
            styles.barFill,
            { width: `${Math.max(pct, 4)}%`, backgroundColor: color },
          ]}
        />
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  daysRow: { marginBottom: 12 },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    paddingVertical: 32,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statBox: { alignItems: 'center', gap: 4 },
  windowRow: { alignItems: 'center', marginTop: 8 },
  recRow: { flexDirection: 'row', alignItems: 'center' },
  barHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: 8,
    borderRadius: 4,
  },
});
