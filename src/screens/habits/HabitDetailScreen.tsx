import { useLayoutEffect, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AppScreen } from '@/components/ui/AppScreen';
import { ElasticLogSheet, ElasticLogSheetRef } from '@/components/habits/ElasticLogSheet';
import { LogEntry } from '@/components/habits/LogEntry';
import { StreakCard } from '@/components/habits/StreakCard';
import { TypeBadge } from '@/components/habits/TypeBadge';
import { renderHabitIcon } from '@/utils/habitIcon';
import {
  useDeleteHabit,
  useDeleteHabitLog,
  useHabit,
  useHabitLogs,
  useHabitStreak,
  useLogHabit,
} from '@/hooks/useHabits';
import { HabitsStackParamList } from '@/navigation/MainTabs';
import { formatDate } from '@/utils/date';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<HabitsStackParamList, 'HabitDetail'>;

export const HabitDetailScreen = ({ route, navigation }: Props) => {
  const { habitId } = route.params;
  const { data: habit, isLoading } = useHabit(habitId);
  const { data: logs = [], isLoading: logsLoading } = useHabitLogs(habitId);
  const { data: streak } = useHabitStreak(habitId);
  const t = useAppTheme();

  const logHabit = useLogHabit();
  const deleteHabit = useDeleteHabit();
  const deleteLog = useDeleteHabitLog();

  // ── Inline log panel state (PROGRESS only) ─────────────────────────────────
  const [showLogPanel, setShowLogPanel] = useState(false);
  const [logValue, setLogValue] = useState('');
  const [logMode, setLogMode] = useState<'ADD' | 'REPLACE'>('ADD');

  // ELASTIC log bottom sheet
  const elasticLogRef = useRef<ElasticLogSheetRef>(null);

  // ── Header actions ───────────────────────────────────────────────────────────
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => navigation.navigate('HabitForm', { habitId })}
          >
            <MaterialCommunityIcons name="pencil-outline" size={20} color={t.colors.text} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn} onPress={handleDelete}>
            <MaterialCommunityIcons name="trash-can-outline" size={20} color={t.colors.danger} />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, habitId]);

  const handleDelete = () => {
    Alert.alert('Delete habit?', 'All logs will also be deleted.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteHabit.mutateAsync(habitId);
            navigation.goBack();
          } catch (e) {
            Alert.alert('Error', parseError(e));
          }
        },
      },
    ]);
  };

  const resetLogPanel = () => {
    setShowLogPanel(false);
    setLogValue('');
    setLogMode('ADD');
  };

  const handleSubmitLog = async () => {
    try {
      let payload: Record<string, unknown> | undefined;
      if (habit?.type === 'PROGRESS') {
        const v = parseInt(logValue, 10);
        if (isNaN(v) || v <= 0) {
          Alert.alert('Validation', 'Enter a positive number.');
          return;
        }
        payload = { value: v, mode: logMode };
      }
      await logHabit.mutateAsync({ habitId, payload });
      resetLogPanel();
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  const handleDeleteLog = async (logId: string) => {
    try {
      await deleteLog.mutateAsync({ logId, habitId });
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  if (isLoading) {
    return (
      <AppScreen>
        <View style={styles.loadingContainer}>
          <AppText muted>Loading habit…</AppText>
        </View>
      </AppScreen>
    );
  }

  if (!habit) {
    return (
      <AppScreen>
        <View style={styles.loadingContainer}>
          <MaterialCommunityIcons name="alert-circle-outline" size={48} color={t.colors.textSubtle} />
          <AppText muted style={{ marginTop: t.spacing.sm }}>Habit not found</AppText>
        </View>
      </AppScreen>
    );
  }

  const recentLogs = logs.slice(0, 5);

  // Parse reminder times from the habit
  const reminderTimeStrings = (habit.reminderTimes ?? []).map((rt) => {
    try {
      const d = new Date(rt.time);
      return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
    } catch { return null; }
  }).filter(Boolean) as string[];

  // Fallback to executionTime if no reminderTimes
  if (reminderTimeStrings.length === 0 && habit.executionTime) {
    try {
      const d = new Date(habit.executionTime);
      reminderTimeStrings.push(
        `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`,
      );
    } catch { /* ignore */ }
  }

  return (
    <AppScreen scroll>
      {/* Header card */}
      <AppCard padded>
        <View style={styles.titleRow}>
          <View style={[styles.habitIconBox, { backgroundColor: t.colors.surfaceAlt, borderRadius: t.radius.md }]}>
            {renderHabitIcon(habit.iconName, 28, habit.iconColor || t.colors.text)}
          </View>
          <View style={styles.titleBody}>
            <AppText size="heading" weight="bold" numberOfLines={2}>
              {habit.title}
            </AppText>
            <TypeBadge type={habit.type} />
          </View>
        </View>
        <InfoRow label="Frequency" value={habit.frequency.replace(/_/g, ' ').toLowerCase()} />
        {reminderTimeStrings.length > 0 && (
          <InfoRow
            label={reminderTimeStrings.length === 1 ? 'Reminder' : 'Reminders'}
            value={reminderTimeStrings.join(', ')}
          />
        )}
        {habit.targetValue != null && (
          <InfoRow
            label="Target"
            value={`${habit.targetValue}${habit.unit ? ` ${habit.unit}` : ''}`}
          />
        )}
        {habit.type === 'ELASTIC' && habit.reviewWindowDays != null && (
          <InfoRow label="Review window" value={`${habit.reviewWindowDays} days`} />
        )}
      </AppCard>

      {/* Streak */}
      {streak && (
        <View style={[styles.section, { marginTop: t.spacing.lg, gap: t.spacing.sm }]}>
          <AppText weight="medium" style={styles.sectionTitle}>Streak</AppText>
          <StreakCard streak={streak} />
          {streak.lastCompletedAt && (
            <AppText muted size="small" style={styles.lastCompleted}>
              Last completed: {formatDate(streak.lastCompletedAt)}
            </AppText>
          )}
        </View>
      )}

      {/* Quick log */}
      <View style={[styles.section, { marginTop: t.spacing.lg, gap: t.spacing.sm }]}>
        {!showLogPanel ? (
          <AppButton
            label={habit.type === 'ELASTIC' ? 'Log performance' : 'Log today'}
            onPress={() => {
              if (habit.type === 'SIMPLE') {
                logHabit
                  .mutateAsync({ habitId })
                  .catch((e) => Alert.alert('Error', parseError(e)));
              } else if (habit.type === 'ELASTIC') {
                elasticLogRef.current?.expand(habitId);
              } else {
                // Default to REPLACE if target already reached
                const curVal = logs[0]?.progress?.currentValue ?? 0;
                if (habit.targetValue != null && habit.targetValue > 0 && curVal >= habit.targetValue) {
                  setLogMode('REPLACE');
                }
                setShowLogPanel(true);
              }
            }}
            loading={logHabit.isPending && !showLogPanel}
            icon={<MaterialCommunityIcons name="plus-circle-outline" size={18} color="#fff" />}
          />
        ) : (
          <AppCard padded>
            {habit.type === 'PROGRESS' && (() => {
              const progressCurrentValue = logs[0]?.progress?.currentValue ?? 0;
              const progressTargetReached =
                habit.targetValue != null && habit.targetValue > 0 && progressCurrentValue >= habit.targetValue;
              return (
              <View style={{ gap: t.spacing.sm }}>
                <AppText weight="bold">Log progress</AppText>

                {/* ADD / REPLACE mode toggle */}
                <View style={styles.modeRow}>
                  {(['ADD', 'REPLACE'] as const).map((m) => {
                    const active = logMode === m;
                    const disabled = m === 'ADD' && progressTargetReached;
                    return (
                      <Pressable
                        key={m}
                        onPress={() => { if (!disabled) setLogMode(m); }}
                        disabled={disabled}
                        style={[
                          styles.modeBtn,
                          {
                            borderColor: disabled
                              ? t.colors.border
                              : active ? t.colors.accent : t.colors.border,
                            backgroundColor: disabled
                              ? t.colors.surfaceAlt
                              : active ? t.colors.accent + '18' : 'transparent',
                            borderRadius: t.radius.md,
                            opacity: disabled ? 0.5 : 1,
                          },
                        ]}
                      >
                        <MaterialCommunityIcons
                          name={m === 'ADD' ? 'plus-circle-outline' : 'swap-horizontal'}
                          size={16}
                          color={disabled ? t.colors.textSubtle : active ? t.colors.accent : t.colors.textMuted}
                        />
                        <AppText
                          size="small"
                          weight={active ? 'semibold' : 'regular'}
                          color={disabled ? t.colors.textSubtle : active ? t.colors.accent : t.colors.textMuted}
                        >
                          {m === 'ADD' ? 'Add' : 'Replace'}
                        </AppText>
                      </Pressable>
                    );
                  })}
                </View>
                {progressTargetReached && (
                  <AppText size="micro" color={t.colors.success}>
                    Daily target reached — use Replace to adjust.
                  </AppText>
                )}

                <AppTextInput
                  label={logMode === 'ADD'
                    ? `Add value${habit.unit ? ` (${habit.unit})` : ''}`
                    : `Set value${habit.unit ? ` (${habit.unit})` : ''}`
                  }
                  value={logValue}
                  onChangeText={setLogValue}
                  keyboardType="number-pad"
                  placeholder="e.g. 500"
                  helper={
                    logMode === 'ADD'
                      ? 'Amount to add to your current progress.'
                      : 'This will replace your current progress.'
                  }
                />
              </View>
              );
            })()}

            <View style={[styles.panelButtons, { marginTop: t.spacing.sm }]}>
              <AppButton
                label="Cancel"
                onPress={resetLogPanel}
                variant="secondary"
                style={styles.panelBtn}
              />
              <AppButton
                label="Log"
                onPress={handleSubmitLog}
                loading={logHabit.isPending}
                style={styles.panelBtn}
              />
            </View>
          </AppCard>
        )}
        <TouchableOpacity
          style={[styles.secondaryBtn, { gap: t.spacing.xs, paddingVertical: t.spacing.sm }]}
          onPress={() => navigation.navigate('HabitLogs', { habitId })}
        >
          <AppText weight="medium" color={t.colors.accent}>
            View all logs
          </AppText>
          <MaterialCommunityIcons name="chevron-right" size={16} color={t.colors.accent} />
        </TouchableOpacity>
      </View>

      {/* ELASTIC links */}
      {habit.type === 'ELASTIC' && (
        <View style={[styles.section, { marginTop: t.spacing.lg, gap: t.spacing.sm }]}>
          <AppText weight="medium" style={styles.sectionTitle}>Elastic</AppText>
          <TouchableOpacity
            style={[styles.linkRow, { gap: t.spacing.sm, paddingVertical: t.spacing.sm, paddingHorizontal: t.spacing.sm }]}
            onPress={() => navigation.navigate('SubHabits', { habitId })}
          >
            <MaterialCommunityIcons name="format-list-bulleted" size={18} color={t.colors.accent} />
            <AppText weight="medium" color={t.colors.accent}>
              Manage sub-habits
            </AppText>
            <MaterialCommunityIcons name="chevron-right" size={16} color={t.colors.accent} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.linkRow, { gap: t.spacing.sm, paddingVertical: t.spacing.sm, paddingHorizontal: t.spacing.sm }]}
            onPress={() => navigation.navigate('ElasticReview', { habitId })}
          >
            <MaterialCommunityIcons name="chart-line" size={18} color={t.colors.accent} />
            <AppText weight="medium" color={t.colors.accent}>
              Elastic review
            </AppText>
            <MaterialCommunityIcons name="chevron-right" size={16} color={t.colors.accent} />
          </TouchableOpacity>
        </View>
      )}

      {/* Recent logs */}
      <View style={[styles.section, { marginTop: t.spacing.lg, gap: t.spacing.sm }]}>
        <AppText weight="medium" style={styles.sectionTitle}>
          Recent logs
        </AppText>
        {logsLoading && <AppText muted>Loading logs…</AppText>}
        {!logsLoading && recentLogs.length === 0 && (
          <View style={styles.loadingContainer}>
            <MaterialCommunityIcons name="notebook-outline" size={36} color={t.colors.textSubtle} />
            <AppText muted style={{ marginTop: t.spacing.xs }}>No logs yet</AppText>
          </View>
        )}
        {recentLogs.map((log) => (
          <LogEntry
            key={log.id}
            log={log}
            type={habit.type}
            onEdit={() => navigation.navigate('HabitLogs', { habitId })}
            onDelete={handleDeleteLog}
          />
        ))}
      </View>

      {/* ELASTIC log bottom sheet */}
      <ElasticLogSheet ref={elasticLogRef} />

      {/* Documentation placeholder */}
      <View style={[styles.section, { marginTop: t.spacing.lg, gap: t.spacing.sm }]}>
        <AppText weight="medium" style={styles.sectionTitle}>Documentation</AppText>
        <AppCard padded>
          <View style={styles.docsPlaceholder}>
            <MaterialCommunityIcons name="file-document-outline" size={18} color={t.colors.textSubtle} />
            <AppText size="small" muted style={{ flex: 1 }}>
              Documentation / rules placeholder — paste additional notes or guidelines for this habit here.
            </AppText>
          </View>
        </AppCard>
      </View>
    </AppScreen>
  );
};

// ─── Small helpers ────────────────────────────────────────────────────────────
const InfoRow = ({ label, value }: { label: string; value: string | React.ReactNode }) => (
  <View style={styles.infoRow}>
    <AppText muted size="small" style={styles.infoLabel}>
      {label}
    </AppText>
    {typeof value === 'string' ? (
      <AppText size="small" weight="medium" style={styles.infoValue}>
        {value}
      </AppText>
    ) : (
      value
    )}
  </View>
);

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  habitIconBox: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBody: { flex: 1, gap: 4 },
  section: {},
  sectionTitle: { marginBottom: 2 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  infoLabel: { flex: 1 },
  infoValue: { flex: 2, textAlign: 'right' },
  headerActions: { flexDirection: 'row' },
  headerBtn: { padding: 4, marginLeft: 4 },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  lastCompleted: { textAlign: 'center', marginTop: 4 },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  panelButtons: { flexDirection: 'row', gap: 8 },
  panelBtn: { flex: 1 },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderWidth: 1,
  },
  docsPlaceholder: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 150,
    paddingVertical: 32,
  },
});
