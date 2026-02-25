import { View, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { AppBadge } from '@/components/ui/AppBadge';
import { PomodoroSession } from '@/types';
import { formatDate, formatTime } from '@/utils/date';
import { useAppTheme } from '@/theme';

interface Props { session: PomodoroSession; }

export const SessionCard = ({ session }: Props) => {
  const t = useAppTheme();
  const duration = session.actualDuration ?? session.plannedDuration;
  const isCompleted = session.endedAt && !session.isAbandoned;
  const tone = isCompleted ? 'success' : session.isAbandoned ? 'danger' : 'accent';
  const label = isCompleted ? 'Completed' : session.isAbandoned ? 'Abandoned' : 'In progress';

  return (
    <AppCard style={{ gap: t.spacing.sm }}>
      <View style={styles.header}>
        <View style={styles.row}>
          <MaterialCommunityIcons name="timer-outline" size={16} color={t.colors.accent} />
          <AppText size="small" weight="medium">
            {formatDate(session.startedAt)} · {formatTime(session.startedAt)}
          </AppText>
        </View>
        <AppBadge label={label} tone={tone} />
      </View>
      <View style={styles.metrics}>
        <View style={styles.metric}>
          <AppText size="subheading" weight="bold" mono color={t.colors.text}>{duration}</AppText>
          <AppText size="micro" muted>min</AppText>
        </View>
        {session.taskId && (
          <View
            style={[
              styles.taskChip,
              { backgroundColor: t.colors.surfaceAlt, paddingHorizontal: t.spacing.sm },
            ]}
          >
            <MaterialCommunityIcons name="link-variant" size={12} color={t.colors.textMuted} />
            <AppText size="micro" muted numberOfLines={1}>Linked task</AppText>
          </View>
        )}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metrics: { flexDirection: 'row', alignItems: 'flex-end', gap: 16 },
  metric: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  taskChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 2, borderRadius: 999 },
});
