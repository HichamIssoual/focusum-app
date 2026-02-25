import { Alert, StyleSheet, TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { HabitLog, HabitType } from '@/types';
import { formatDate } from '@/utils/date';
import { useAppTheme } from '@/theme';

type Props = {
  log: HabitLog;
  type: HabitType;
  onEdit?: (log: HabitLog) => void;
  onDelete?: (logId: string) => void;
};

const logDetail = (log: HabitLog, type: HabitType): string => {
  if (type === 'ELASTIC') {
    const parts: string[] = [];
    if (log.levelNumber != null) parts.push(`Level ${log.levelNumber}`);
    if (log.points != null) parts.push(`${log.points} pts`);
    return parts.join(' · ') || 'Logged';
  }
  if (type === 'PROGRESS') {
    const unit = log.progress?.unit;
    if (log.value != null) {
      return `Value: ${log.value}${unit ? ` ${unit}` : ''}`;
    }
    return `Count: ${log.completedCount}`;
  }
  return `${log.completedCount} completion${log.completedCount !== 1 ? 's' : ''}`;
};

export const LogEntry = ({ log, type, onEdit, onDelete }: Props) => {
  const t = useAppTheme();
  const handleDelete = () => {
    Alert.alert('Delete log?', 'This log entry will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => onDelete?.(log.id),
      },
    ]);
  };

  return (
    <AppCard>
      <View style={styles.card}>
        <View style={styles.body}>
          <AppText weight="medium">{formatDate(log.date)}</AppText>
          <AppText muted size="small">
            {logDetail(log, type)}
          </AppText>
        </View>
        <View style={styles.actions}>
          {onEdit && (
            <TouchableOpacity onPress={() => onEdit(log)} style={styles.action}>
              <MaterialCommunityIcons name="pencil-outline" size={16} color={t.colors.textMuted} />
            </TouchableOpacity>
          )}
          {onDelete && (
            <TouchableOpacity onPress={handleDelete} style={styles.action}>
              <MaterialCommunityIcons name="trash-can-outline" size={16} color={t.colors.danger} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  body: { flex: 1, gap: 2 },
  actions: { flexDirection: 'row', gap: 4 },
  action: { padding: 4 },
});
