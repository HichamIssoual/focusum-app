import { FlatList, StyleSheet, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { useDueHabits } from '@/hooks/useHabits';
import { useTasks } from '@/hooks/useTasks';
import { usePomodoroStats } from '@/hooks/usePomodoro';
import { useAuth } from '@/hooks/useAuth';
import { DashboardStackParamList } from '@/navigation/MainTabs';
import { theme, useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<DashboardStackParamList, 'Dashboard'>;

export const DashboardScreen = ({ navigation }: Props) => {
  const { user } = useAuth();
  const { data: dueHabits } = useDueHabits();
  const { data: todayTasks } = useTasks({ today: true, limit: 5 });
  const { data: pomodoroStats } = usePomodoroStats();
  const t = useAppTheme();

  return (
    <Screen scroll>
      <AppText size="heading" weight="bold" style={styles.greeting}>
        Hey {user?.fullName || user?.username || 'there'}
      </AppText>
      <AppText muted>Here is a quick look at your day.</AppText>

      {/* ── Stats entry ── */}
      <TouchableOpacity
        onPress={() => navigation.navigate('StatsHub')}
        activeOpacity={0.8}
        style={styles.statsEntryWrapper}
      >
        <Card style={styles.statsEntryCard}>
          <View style={styles.statsEntryLeft}>
            <AppText size="subheading" weight="bold">📊 Stats</AppText>
            <AppText muted size="small">Productivity · Heatmap · Insights</AppText>
          </View>
          <Ionicons name="chevron-forward" size={20} color={t.colors.textMuted} />
        </Card>
      </TouchableOpacity>

      <View style={styles.section}>
        <AppText size="subheading" weight="bold">
          Focus summary
        </AppText>
        <View style={styles.metricsRow}>
          <MetricCard label="Due habits" value={dueHabits?.length ?? 0} />
          <MetricCard label="Today's tasks" value={todayTasks?.items.length ?? 0} />
          <MetricCard
            label="Focus mins"
            value={pomodoroStats?.totalFocusDuration ?? 0}
            accent
          />
        </View>
      </View>

      <View style={styles.section}>
        <SectionHeader title="Next habits" />
        {dueHabits && dueHabits.length > 0 ? (
          <FlatList
            data={dueHabits.slice(0, 5)}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <Card style={styles.listCard}>
                <AppText weight="medium">{item.title}</AppText>
                <AppText muted>{item.frequency}</AppText>
              </Card>
            )}
            ItemSeparatorComponent={() => <View style={styles.spacer} />}
            scrollEnabled={false}
          />
        ) : (
          <EmptyState message="No habits due soon" />
        )}
      </View>

      <View style={styles.section}>
        <SectionHeader title="Today's tasks" />
        {todayTasks && todayTasks.items.length > 0 ? (
          <FlatList
            data={todayTasks.items}
            keyExtractor={(task, i) => task.id ?? `dash-task-${i}`}
            renderItem={({ item }) => (
              <Card style={styles.listCard}>
                <AppText weight="medium">{item.title}</AppText>
                <AppText muted>{item.isCompleted ? 'Completed' : 'Pending'}</AppText>
              </Card>
            )}
            ItemSeparatorComponent={() => <View style={styles.spacer} />}
            scrollEnabled={false}
          />
        ) : (
          <EmptyState message="No tasks scheduled for today" />
        )}
      </View>
    </Screen>
  );
};

const SectionHeader = ({ title }: { title: string }) => (
  <AppText size="subheading" weight="bold" style={styles.sectionTitle}>
    {title}
  </AppText>
);

const MetricCard = ({ label, value, accent = false }: { label: string; value: number; accent?: boolean }) => {
  const t = useAppTheme();
  return (
    <Card style={[styles.metricCard, accent && { borderColor: t.colors.accent }]}>
      <AppText size="heading" weight="bold">
        {value}
      </AppText>
      <AppText muted>{label}</AppText>
    </Card>
  );
};

const styles = StyleSheet.create({
  greeting: {
    marginBottom: theme.spacing.xs
  },
  section: {
    marginTop: theme.spacing.lg,
    gap: theme.spacing.sm
  },
  metricsRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm
  },
  metricCard: {
    flex: 1,
    alignItems: 'center'
  },
  statsEntryWrapper: {
    marginTop: theme.spacing.md,
  },
  statsEntryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsEntryLeft: {
    gap: theme.spacing.xs,
  },
  sectionTitle: {
    marginBottom: theme.spacing.sm
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  spacer: {
    height: theme.spacing.sm
  }
});
