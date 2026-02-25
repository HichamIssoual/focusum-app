/**
 * HabitLogsScreen
 *
 * Shows all logs for a habit. Supports:
 *  - Adding a new log (type-aware input)
 *  - Editing a log (completedCount or value)
 *  - Deleting a log
 */
import { useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/ui/AppText';
import { AppDatePicker } from '@/components/ui/AppDatePicker';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppTextInput } from '@/components/ui/AppTextInput';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { LogEntry } from '@/components/habits/LogEntry';
import {
  useDeleteHabitLog,
  useHabit,
  useHabitLogs,
  useLevels,
  useLogHabit,
  useSubHabits,
  useUpdateHabitLog,
} from '@/hooks/useHabits';
import { HabitsStackParamList } from '@/navigation/MainTabs';
import { HabitLog } from '@/types';
import { toISODate } from '@/utils/date';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<HabitsStackParamList, 'HabitLogs'>;

export const HabitLogsScreen = ({ route }: Props) => {
  const { habitId } = route.params;
  const { data: habit } = useHabit(habitId);
  const { data: logs = [], isFetching, refetch } = useHabitLogs(habitId);
  const t = useAppTheme();

  const logHabit = useLogHabit();
  const updateLog = useUpdateHabitLog();
  const deleteLog = useDeleteHabitLog();
  // Sub-habits & levels for ELASTIC logging (must be before early return)
  const { data: subHabits = [] } = useSubHabits(
    habit?.type === 'ELASTIC' ? habitId : undefined,
  );
  const [addSubHabitId, setAddSubHabitId] = useState('');
  const [addLevelId, setAddLevelId] = useState('');
  const { data: addLevels = [] } = useLevels(
    habit?.type === 'ELASTIC' && addSubHabitId ? habitId : undefined,
    addSubHabitId || undefined,
  );
  // ── Add log form state ────────────────────────────────────────────────────────
  const [showAdd, setShowAdd] = useState(false);
  const [addDate, setAddDate] = useState<Date | null>(new Date());
  const [addCount, setAddCount] = useState('1');
  const [addValue, setAddValue] = useState('');
  const [addDelta, setAddDelta] = useState('');

  // ── Edit log form state ───────────────────────────────────────────────────────
  const [editingLog, setEditingLog] = useState<HabitLog | null>(null);
  const [editCount, setEditCount] = useState('');
  const [editValue, setEditValue] = useState('');

  if (!habit) return null;

  const type = habit.type;

  // ── Add handler ───────────────────────────────────────────────────────────────
  const handleAdd = async () => {
    try {
      const payload: Record<string, unknown> = { date: addDate ? toISODate(addDate) : toISODate(new Date()) };
      if (type === 'SIMPLE') {
        const n = parseInt(addCount, 10);
        if (n >= 0) payload.completedCount = n;
      } else if (type === 'PROGRESS') {
        const v = parseInt(addValue, 10);
        const d = parseInt(addDelta, 10);
        if (!isNaN(v) && addValue !== '') payload.value = v;
        else if (!isNaN(d) && addDelta !== '') payload.delta = d;
        else { Alert.alert('Validation', 'Enter a value or delta amount.'); return; }
      } else if (type === 'ELASTIC') {
        if (!addSubHabitId) { Alert.alert('Validation', 'Select a sub-habit.'); return; }
        if (!addLevelId) { Alert.alert('Validation', 'Select a level.'); return; }
        payload.subHabitId = addSubHabitId;
        payload.levelId = addLevelId;
      }
      await logHabit.mutateAsync({ habitId, payload });
      setShowAdd(false);
      resetAddForm();
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  const resetAddForm = () => {
    setAddDate(new Date());
    setAddCount('1');
    setAddValue('');
    setAddDelta('');
    setAddSubHabitId('');
    setAddLevelId('');
  };

  // ── Edit handler ──────────────────────────────────────────────────────────────
  const openEdit = (log: HabitLog) => {
    setEditingLog(log);
    setEditCount(String(log.completedCount));
    setEditValue(log.value != null ? String(log.value) : '');
  };

  const handleEdit = async () => {
    if (!editingLog) return;
    const payload: Record<string, number> = {};
    const count = parseInt(editCount, 10);
    const value = parseInt(editValue, 10);
    if (!isNaN(count)) payload.completedCount = count;
    if (!isNaN(value)) payload.value = value;
    if (Object.keys(payload).length === 0) {
      Alert.alert('Validation', 'Enter at least one value to update.');
      return;
    }
    try {
      await updateLog.mutateAsync({ logId: editingLog.id, habitId, payload });
      setEditingLog(null);
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  const handleDelete = async (logId: string) => {
    try {
      await deleteLog.mutateAsync({ logId, habitId });
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: t.colors.background }]}>
      {/* Add form */}
      {showAdd && (
        <AppCard padded>
          <AppText weight="bold" style={styles.formTitle}>Add log</AppText>
          <AppDatePicker
            label="Date"
            value={addDate}
            onChange={(d) => setAddDate(d && !isNaN(d.getTime()) ? d : null)}
          />
          {type === 'SIMPLE' && (
            <AppTextInput
              label="Completed count"
              value={addCount}
              onChangeText={setAddCount}
              keyboardType="number-pad"
              placeholder="1"
            />
          )}
          {type === 'PROGRESS' && (
            <>
              <AppTextInput
                label="Value (absolute)"
                value={addValue}
                onChangeText={setAddValue}
                keyboardType="number-pad"
                placeholder="0"
              />
              <AppTextInput
                label="OR Delta (+amount)"
                value={addDelta}
                onChangeText={setAddDelta}
                keyboardType="number-pad"
                placeholder="0"
              />
            </>
          )}
          {type === 'ELASTIC' && (
            <>
              <AppText size="small" weight="medium">Sub-habit</AppText>
              <View style={styles.chipRow}>
                {subHabits.length === 0 ? (
                  <AppText muted size="small">
                    No sub-habits yet — add them from the detail screen.
                  </AppText>
                ) : (
                  subHabits.map((sh) => (
                    <TouchableOpacity
                      key={sh.id}
                      style={[styles.chip, {
                        borderColor: addSubHabitId === sh.id ? t.colors.accent : t.colors.border,
                      }, addSubHabitId === sh.id && { backgroundColor: t.colors.accent }]}
                      onPress={() => { setAddSubHabitId(sh.id); setAddLevelId(''); }}
                    >
                      <AppText
                        size="small"
                        weight={addSubHabitId === sh.id ? 'medium' : 'regular'}
                        style={{
                          color: addSubHabitId === sh.id
                            ? t.colors.text
                            : t.colors.textMuted,
                        }}
                      >
                        {sh.title}
                      </AppText>
                    </TouchableOpacity>
                  ))
                )}
              </View>
              {addSubHabitId !== '' && (
                <>
                  <AppText size="small" weight="medium">Level</AppText>
                  <View style={styles.chipRow}>
                    {addLevels.length === 0 ? (
                      <AppText muted size="small">No levels for this sub-habit.</AppText>
                    ) : (
                      addLevels.map((lv) => (
                        <TouchableOpacity
                          key={lv.id}
                          style={[styles.chip, {
                            borderColor: addLevelId === lv.id ? t.colors.accent : t.colors.border,
                          }, addLevelId === lv.id && { backgroundColor: t.colors.accent }]}
                          onPress={() => setAddLevelId(lv.id)}
                        >
                          <AppText
                            size="small"
                            weight={addLevelId === lv.id ? 'medium' : 'regular'}
                            style={{
                              color: addLevelId === lv.id
                                ? t.colors.text
                                : t.colors.textMuted,
                            }}
                          >
                            {`Lv ${lv.levelNumber}: ${lv.label}`}
                          </AppText>
                        </TouchableOpacity>
                      ))
                    )}
                  </View>
                </>
              )}
            </>
          )}
          <View style={styles.formButtons}>
            <AppButton
              label="Cancel"
              onPress={() => { setShowAdd(false); resetAddForm(); }}
              variant="secondary"
              style={styles.formBtn}
            />
            <AppButton
              label="Log"
              onPress={handleAdd}
              loading={logHabit.isPending}
              style={styles.formBtn}
            />
          </View>
        </AppCard>
      )}

      {/* Edit form */}
      {editingLog && (
        <AppCard padded>
          <AppText weight="bold" style={styles.formTitle}>Edit log</AppText>
          <AppTextInput
            label="Completed count"
            value={editCount}
            onChangeText={setEditCount}
            keyboardType="number-pad"
          />
          {(type === 'PROGRESS' || type === 'ELASTIC') && (
            <AppTextInput
              label="Value"
              value={editValue}
              onChangeText={setEditValue}
              keyboardType="number-pad"
            />
          )}
          <View style={styles.formButtons}>
            <AppButton
              label="Cancel"
              onPress={() => setEditingLog(null)}
              variant="secondary"
              style={styles.formBtn}
            />
            <AppButton
              label="Save"
              onPress={handleEdit}
              loading={updateLog.isPending}
              style={styles.formBtn}
            />
          </View>
        </AppCard>
      )}

      <FlatList
        data={logs}
        keyExtractor={(log) => log.id}
        renderItem={({ item }) => (
          <LogEntry
            log={item}
            type={type}
            onEdit={openEdit}
            onDelete={handleDelete}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          !isFetching ? (
            <View style={{ alignItems: 'center', paddingVertical: 32 }}>
              <MaterialCommunityIcons name="notebook-outline" size={36} color={t.colors.textSubtle} />
              <AppText muted style={{ marginTop: 8 }}>No logs for this habit</AppText>
            </View>
          ) : null
        }
        ListHeaderComponent={() => (
          <View style={styles.header}>
            {!showAdd && !editingLog && (
              <AppButton
                label="+ Add log"
                onPress={() => setShowAdd(true)}
              />
            )}
          </View>
        )}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={refetch}
            tintColor={t.colors.accent}
          />
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  list: { paddingBottom: 32 },
  header: { marginBottom: 16 },
  separator: { height: 8 },
  formTitle: { marginBottom: 4 },
  formButtons: { flexDirection: 'row', gap: 8, marginTop: 4 },
  formBtn: { flex: 1 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
});
