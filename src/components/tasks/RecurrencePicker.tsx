/**
 * RecurrencePicker
 *
 * Encodes/decodes the backend's iCal-like recurrence string format:
 *   "FREQ=DAILY;INTERVAL=2"  |  "FREQ=WEEKLY"  |  "FREQ=MONTHLY"
 *
 * Constraints mirroring backend validation:
 *   - INTERVAL is only accepted when FREQ=DAILY
 *   - INTERVAL must be >= 2 (INTERVAL=1 is implied by no INTERVAL)
 */
import { StyleSheet, TouchableOpacity, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextField } from '@/components/TextField';
import { RecurrenceFrequency } from '@/types';
import { theme, useAppTheme } from '@/theme';

const FREQUENCIES: { value: RecurrenceFrequency; label: string }[] = [
  { value: 'DAILY', label: 'Daily' },
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
];

export type RecurrenceValue = {
  freq: RecurrenceFrequency | null;
  interval: number | null;
};

type Props = {
  value: RecurrenceValue;
  onChange: (v: RecurrenceValue) => void;
};

export const RecurrencePicker = ({ value, onChange }: Props) => {
  const t = useAppTheme();
  const setFreq = (freq: RecurrenceFrequency | null) => {
    // Clear interval when switching away from DAILY
    onChange({ freq, interval: freq === 'DAILY' ? value.interval : null });
  };

  return (
    <View style={styles.container}>
      <AppText style={[styles.sectionLabel, { color: t.colors.textMuted }]}>Repeat</AppText>
      <View style={styles.chipRow}>
        {/* "None" chip */}
        <Chip
          label="None"
          active={value.freq === null}
          onPress={() => setFreq(null)}
        />
        {FREQUENCIES.map((f) => (
          <Chip
            key={f.value}
            label={f.label}
            active={value.freq === f.value}
            onPress={() => setFreq(f.value)}
          />
        ))}
      </View>

      {value.freq === 'DAILY' && (
        <View style={styles.intervalRow}>
          <AppText style={[styles.intervalLabel, { color: t.colors.textMuted }]}>Every</AppText>
          <TextField
            label="Interval (days)"
            style={styles.intervalInput}
            keyboardType="number-pad"
            value={value.interval ? String(value.interval) : ''}
            onChangeText={(text) => {
              const n = parseInt(text, 10);
              onChange({ ...value, interval: Number.isFinite(n) && n >= 2 ? n : null });
            }}
            placeholder="2"
          />
          <AppText style={[styles.intervalLabel, { color: t.colors.textMuted }]}>days</AppText>
        </View>
      )}
    </View>
  );
};

const Chip = ({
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
      style={[
        styles.chip,
        { borderColor: active ? t.colors.accent : t.colors.border },
        active && { backgroundColor: t.colors.accent + '22' },
      ]}
      onPress={onPress}
    >
      <AppText style={[styles.chipText, { color: active ? t.colors.accent : t.colors.textMuted }]}>
        {label}
      </AppText>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: { gap: theme.spacing.sm },
  sectionLabel: { fontSize: theme.typography.small },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.sm },
  chip: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
  },
  chipText: { fontSize: theme.typography.small },
  intervalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  intervalLabel: { fontSize: theme.typography.small },
  intervalInput: { width: 64 },
});
