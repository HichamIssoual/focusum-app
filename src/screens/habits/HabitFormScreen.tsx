/**
 * HabitFormScreen
 *
 * Step wizard for creating or editing a habit.
 *   Step 1 – Basics    : title, type, icon
 *   Step 2 – Schedule  : mode + mode-specific fields
 *   Step 3 – Settings  : targetValue (PROGRESS), reviewWindowDays
 */
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AppTimePicker } from '@/components/ui/AppTimePicker';
import { IconPickerSheet, IconPickerSheetRef } from '@/components/habits/IconPickerSheet';
import { renderHabitIcon, DEFAULT_HABIT_ICON } from '@/utils/habitIcon';
import { DEFAULT_ICON_COLOR } from '@/utils/constants';
import { useCreateHabit, useHabit, useUpdateHabit } from '@/hooks/useHabits';
import { HabitsStackParamList } from '@/navigation/MainTabs';
import { HabitFrequency, HabitIntervalUnit, HabitType } from '@/types';
import { HabitSchedulePayload } from '@/api/types';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<HabitsStackParamList, 'HabitForm'>;

const STEPS = ['Basics', 'Schedule', 'Settings'] as const;
type Step = (typeof STEPS)[number];
const STEP_COUNT = STEPS.length;

type FormState = {
  title: string;
  type: HabitType;
  iconName: string;
  iconColor: string;
  reminderTimes: string[]; // array of "HH:mm" strings
  mode: HabitFrequency;
  // CUSTOM_INTERVAL
  intervalUnit: HabitIntervalUnit | '';
  intervalValue: string;
  // SPECIFIC_DAYS  (array of 1-7)
  daysOfWeek: number[];
  // TIMES_PER_PERIOD
  timesPerPeriod: string;
  periodUnit: HabitIntervalUnit | '';
  // Settings
  targetValue: string;
  unit: string;
  reviewWindowDays: string;
};

const MAX_REMINDERS = 10;

const defaultForm = (): FormState => ({
  title: '',
  type: 'SIMPLE',
  iconName: DEFAULT_HABIT_ICON,
  iconColor: DEFAULT_ICON_COLOR,
  reminderTimes: [],
  mode: 'DAILY',
  intervalUnit: '',
  intervalValue: '',
  daysOfWeek: [],
  timesPerPeriod: '',
  periodUnit: '',
  targetValue: '',
  unit: '',
  reviewWindowDays: '14',
});

const TYPES: HabitType[] = ['SIMPLE', 'PROGRESS', 'ELASTIC'];
const MODES: HabitFrequency[] = [
  'DAILY',
  'WEEKLY',
  'MONTHLY',
  'CUSTOM_INTERVAL',
  'SPECIFIC_DAYS',
  'TIMES_PER_PERIOD',
];
const UNITS: HabitIntervalUnit[] = ['DAY', 'WEEK', 'MONTH'];

export const HabitFormScreen = ({ route, navigation }: Props) => {
  const { habitId, initialTitle, initialType, initialIconName, initialIconColor, initialTargetValue, initialUnit } = route.params ?? {};
  const isEdit = Boolean(habitId);
  const t = useAppTheme();

  const { data: existing } = useHabit(habitId);
  const createHabit = useCreateHabit();
  const updateHabit = useUpdateHabit();

  const iconPickerRef = useRef<IconPickerSheetRef>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState<FormState>(() => {
    const base = defaultForm();
    // Seed from QuickAdd → More Options navigation params
    if (!isEdit) {
      if (initialTitle) base.title = initialTitle;
      if (initialType) base.type = initialType;
      if (initialIconName) base.iconName = initialIconName;
      if (initialIconColor) base.iconColor = initialIconColor;
      if (initialTargetValue) base.targetValue = initialTargetValue;
      if (initialUnit) base.unit = initialUnit;
    }
    return base;
  });

  useEffect(() => {
    if (existing) {
      // Parse reminderTimes from backend (ISO strings → HH:mm)
      const parsedReminders: string[] = (existing.reminderTimes ?? []).map((rt) => {
        try {
          const d = new Date(rt.time);
          return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
        } catch { return ''; }
      }).filter(Boolean);

      // Fallback: if no reminderTimes but executionTime exists, use it
      if (parsedReminders.length === 0 && existing.executionTime) {
        try {
          const d = new Date(existing.executionTime);
          parsedReminders.push(
            `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`,
          );
        } catch { /* ignore */ }
      }

      setForm({
        title: existing.title,
        type: existing.type,
        iconName: existing.iconName || DEFAULT_HABIT_ICON,
        iconColor: existing.iconColor || DEFAULT_ICON_COLOR,
        reminderTimes: parsedReminders,
        mode: existing.schedule?.mode ?? existing.frequency,
        intervalUnit: existing.schedule?.intervalUnit ?? '',
        intervalValue: existing.schedule?.intervalValue
          ? String(existing.schedule.intervalValue)
          : '',
        daysOfWeek: existing.schedule?.daysOfWeek ?? existing.specificDaysOfWeek ?? [],
        timesPerPeriod: existing.schedule?.timesPerPeriod
          ? String(existing.schedule.timesPerPeriod)
          : '',
        periodUnit: existing.schedule?.periodUnit ?? '',
        targetValue: existing.targetValue ? String(existing.targetValue) : '',
        unit: existing.unit ?? '',
        reviewWindowDays: String(existing.reviewWindowDays ?? 14),
      });
    }
  }, [existing]);

  const update = (patch: Partial<FormState>) =>
    setForm((prev) => ({ ...prev, ...patch }));

  // ── Validation ──────────────────────────────────────────────────────────────
  const validate = (): string | null => {
    if (stepIndex === 0) {
      if (!form.title.trim()) return 'Title is required.';
    }
    if (stepIndex === 1) {
      if (form.mode === 'CUSTOM_INTERVAL') {
        if (!form.intervalUnit) return 'Interval unit is required.';
        const val = parseInt(form.intervalValue, 10);
        if (!val || val < 1) return 'Interval value must be ≥ 1.';
      }
      if (form.mode === 'SPECIFIC_DAYS') {
        if (form.daysOfWeek.length === 0) return 'Select at least one day.';
        if (form.daysOfWeek.some((d) => d < 1 || d > 7)) return 'Days must be between 1 and 7.';
      }
      if (form.mode === 'TIMES_PER_PERIOD') {
        const n = parseInt(form.timesPerPeriod, 10);
        if (!n || n < 1) return 'Times per period must be ≥ 1.';
        if (!form.periodUnit) return 'Period unit is required.';
      }
    }
    if (stepIndex === 2) {
      if (form.type === 'PROGRESS' && form.targetValue) {
        const v = parseInt(form.targetValue, 10);
        if (!v || v < 1) return 'Target value must be a positive integer.';
      }
      if (form.type === 'ELASTIC') {
        const rw = parseInt(form.reviewWindowDays, 10);
        if (!rw || rw < 1 || rw > 365) return 'Review window must be 1–365 days.';
      }
    }
    return null;
  };

  const handleNext = () => {
    const err = validate();
    if (err) { Alert.alert('Validation', err); return; }
    if (stepIndex < STEP_COUNT - 1) setStepIndex((i) => i + 1);
  };

  const handleBack = () => {
    if (stepIndex > 0) setStepIndex((i) => i - 1);
  };

  // ── Submit ──────────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    const err = validate();
    if (err) { Alert.alert('Validation', err); return; }

    const schedule = buildSchedulePayload(form);
    const targetValue = form.type === 'PROGRESS' && form.targetValue
      ? parseInt(form.targetValue, 10)
      : undefined;

    // Convert HH:mm reminder times to ISO datetime strings
    const reminderTimes = form.reminderTimes
      .filter((t) => t.length > 0)
      .map((hhmm) => {
        const [hh, mm] = hhmm.split(':').map(Number);
        const d = new Date('2000-01-01T00:00:00Z');
        d.setUTCHours(hh, mm, 0, 0);
        return d.toISOString();
      });

    const payload = {
      title: form.title.trim(),
      type: form.type,
      iconName: form.iconName.trim() || DEFAULT_HABIT_ICON,
      iconColor: form.iconColor.trim() || DEFAULT_ICON_COLOR,
      schedule,
      ...(targetValue != null ? { targetValue } : {}),
      ...(form.type === 'PROGRESS' ? { unit: form.unit.trim() || null } : {}),
      ...(form.type === 'ELASTIC'
        ? { reviewWindowDays: parseInt(form.reviewWindowDays, 10) || 14 }
        : {}),
      ...(reminderTimes.length > 0 ? { reminderTimes } : {}),
    };

    try {
      if (isEdit) {
        await updateHabit.mutateAsync({ id: habitId!, payload });
      } else {
        await createHabit.mutateAsync(payload);
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  const isSaving = createHabit.isPending || updateHabit.isPending;

  return (
    <AppScreen>
      {/* Step indicator */}
      <View style={[styles.stepRow, { gap: t.spacing.sm, marginBottom: t.spacing.xs }]}>
        {STEPS.map((s, i) => (
          <View key={s} style={[styles.stepDot, { backgroundColor: i <= stepIndex ? t.colors.accent : t.colors.surfaceAlt }]} />
        ))}
      </View>
      <AppText weight="bold" size="subheading" style={{ marginBottom: t.spacing.md }}>
        {STEPS[stepIndex]}
      </AppText>

      <ScrollView
        style={styles.body}
        contentContainerStyle={{ paddingBottom: t.spacing.lg, gap: t.spacing.md }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {stepIndex === 0 && (
          <BasicsStep form={form} update={update} onPickIcon={() => iconPickerRef.current?.expand()} />
        )}
        {stepIndex === 1 && (
          <ScheduleStep form={form} update={update} />
        )}
        {stepIndex === 2 && (
          <SettingsStep form={form} update={update} />
        )}
      </ScrollView>

      {/* Navigation buttons */}
      <View style={[styles.buttons, { gap: t.spacing.sm, paddingTop: t.spacing.sm }]}>
        {stepIndex > 0 && (
          <AppButton
            label="Back"
            onPress={handleBack}
            variant="secondary"
            style={styles.backBtn}
          />
        )}
        {stepIndex < STEP_COUNT - 1 ? (
          <AppButton label="Next" onPress={handleNext} style={styles.nextBtn} />
        ) : (
          <AppButton
            label={isEdit ? 'Save changes' : 'Create habit'}
            onPress={handleSubmit}
            loading={isSaving}
            style={styles.nextBtn}
          />
        )}
      </View>

      {/* Icon Picker Sheet */}
      <IconPickerSheet
        ref={iconPickerRef}
        selectedIcon={form.iconName}
        onSelect={(name) => update({ iconName: name })}
        selectedColor={form.iconColor}
        onColorSelect={(color) => update({ iconColor: color })}
      />
    </AppScreen>
  );
};

// ─── Step components ──────────────────────────────────────────────────────────
const BasicsStep = ({
  form,
  update,
  onPickIcon,
}: {
  form: FormState;
  update: (p: Partial<FormState>) => void;
  onPickIcon: () => void;
}) => {
  const t = useAppTheme();
  return (
    <View style={styles.stepContent}>
      <AppTextInput
        label="Title"
        value={form.title}
        onChangeText={(t) => update({ title: t })}
        placeholder="e.g. Morning run"
      />

      {/* Icon picker */}
      <View style={{ gap: 6 }}>
        <AppText weight="medium" size="small" style={styles.fieldLabel}>
          Icon
        </AppText>
        <TouchableOpacity
          onPress={onPickIcon}
          activeOpacity={0.7}
          style={[
            styles.iconPreview,
            {
              backgroundColor: t.colors.surfaceAlt,
              borderRadius: t.radius.md,
              borderColor: t.colors.border,
            },
          ]}
        >
          {renderHabitIcon(form.iconName, 28, form.iconColor || t.colors.text)}
          <AppText size="small" muted style={{ marginLeft: 10 }}>
            Tap to change icon & color
          </AppText>
        </TouchableOpacity>
      </View>

      <AppText weight="medium" size="small" style={styles.fieldLabel}>Type</AppText>
      <View style={styles.chipRow}>
        {TYPES.map((t) => (
          <Chip
            key={t}
            label={t}
            active={form.type === t}
            onPress={() => update({ type: t })}
          />
        ))}
      </View>
    </View>
  );
};

const ScheduleStep = ({
  form,
  update,
}: {
  form: FormState;
  update: (p: Partial<FormState>) => void;
}) => (
  <View style={styles.stepContent}>
    <AppText weight="medium" size="small" style={styles.fieldLabel}>Frequency mode</AppText>
    <View style={styles.chipRow}>
      {MODES.map((m) => (
        <Chip
          key={m}
          label={m.replace(/_/g, ' ')}
          active={form.mode === m}
          onPress={() => update({ mode: m })}
        />
      ))}
    </View>

    {form.mode === 'CUSTOM_INTERVAL' && (
      <>
        <AppText weight="medium" size="small" style={styles.fieldLabel}>Interval unit</AppText>
        <View style={styles.chipRow}>
          {UNITS.map((u) => (
            <Chip
              key={u}
              label={u}
              active={form.intervalUnit === u}
              onPress={() => update({ intervalUnit: u })}
            />
          ))}
        </View>
        <AppTextInput
          label="Interval value (e.g. every 3 days)"
          value={form.intervalValue}
          onChangeText={(v) => update({ intervalValue: v })}
          keyboardType="number-pad"
          placeholder="1"
        />
      </>
    )}

    {form.mode === 'SPECIFIC_DAYS' && (
      <DayPicker selected={form.daysOfWeek} onChange={(days) => update({ daysOfWeek: days })} />
    )}

    {form.mode === 'TIMES_PER_PERIOD' && (
      <>
        <AppTextInput
          label="Times per period"
          value={form.timesPerPeriod}
          onChangeText={(v) => update({ timesPerPeriod: v })}
          keyboardType="number-pad"
          placeholder="3"
        />
        <AppText weight="medium" size="small" style={styles.fieldLabel}>Period unit</AppText>
        <View style={styles.chipRow}>
          {UNITS.map((u) => (
            <Chip
              key={u}
              label={u}
              active={form.periodUnit === u}
              onPress={() => update({ periodUnit: u })}
            />
          ))}
        </View>
      </>
    )}
  </View>
);

const SettingsStep = ({
  form,
  update,
}: {
  form: FormState;
  update: (p: Partial<FormState>) => void;
}) => {
  const t = useAppTheme();
  return (
    <View style={styles.stepContent}>
      {form.type === 'PROGRESS' && (
        <AppTextInput
          label="Target value (optional)"
          value={form.targetValue}
          onChangeText={(v) => update({ targetValue: v })}
          keyboardType="number-pad"
          placeholder="e.g. 10000 (steps)"
        />
      )}
      {form.type === 'PROGRESS' && (
        <AppTextInput
          label="Unit (optional, max 20 chars)"
          value={form.unit}
          onChangeText={(v) => update({ unit: v.slice(0, 20) })}
          placeholder="e.g. steps, ml, pages"
          helper="Label displayed next to progress values."
        />
      )}
      {form.type === 'ELASTIC' && (
        <AppTextInput
          label="Review window (days, 1–365)"
          value={form.reviewWindowDays}
          onChangeText={(v) => update({ reviewWindowDays: v })}
          keyboardType="number-pad"
          placeholder="14"
          helper="How many days back to show in the elastic review."
        />
      )}

      {/* Reminder times (max 10) */}
      <View style={{ gap: 8 }}>
        <AppText weight="medium" size="small" style={styles.fieldLabel}>
          Reminder times
        </AppText>
        {form.reminderTimes.map((time, idx) => (
          <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <AppTimePicker
                value={time || null}
                onChange={(v) => {
                  const next = [...form.reminderTimes];
                  next[idx] = v;
                  update({ reminderTimes: next });
                }}
              />
            </View>
            <TouchableOpacity
              onPress={() => {
                const next = form.reminderTimes.filter((_, i) => i !== idx);
                update({ reminderTimes: next });
              }}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MaterialCommunityIcons
                name="close-circle-outline"
                size={22}
                color={t.colors.danger}
              />
            </TouchableOpacity>
          </View>
        ))}
        {form.reminderTimes.length < MAX_REMINDERS && (
          <TouchableOpacity
            onPress={() => update({ reminderTimes: [...form.reminderTimes, ''] })}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 }}
          >
            <MaterialCommunityIcons name="plus-circle-outline" size={20} color={t.colors.accent} />
            <AppText size="small" color={t.colors.accent} weight="medium">
              Add reminder{form.reminderTimes.length === 0 ? '' : ` (${form.reminderTimes.length}/${MAX_REMINDERS})`}
            </AppText>
          </TouchableOpacity>
        )}
        <AppText size="micro" muted>
          Set times when you want to be reminded about this habit.
        </AppText>
      </View>

      {/* Documentation placeholder */}
      <View
        style={[
          styles.docsPlaceholder,
          {
            backgroundColor: t.colors.surfaceAlt,
            borderRadius: t.radius.md,
            borderColor: t.colors.border,
          },
        ]}
      >
        <MaterialCommunityIcons
          name="file-document-outline"
          size={18}
          color={t.colors.textSubtle}
        />
        <AppText size="small" muted style={{ flex: 1 }}>
          Documentation / rules placeholder — paste additional notes or
          guidelines for this habit here.
        </AppText>
      </View>
    </View>
  );
};

// ─── Chip ─────────────────────────────────────────────────────────────────────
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
        active && { backgroundColor: t.colors.accent },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <AppText
        size="small"
        weight={active ? 'medium' : 'regular'}
        style={{ color: active ? t.colors.text : t.colors.textMuted }}
      >
        {label}
      </AppText>
    </TouchableOpacity>
  );
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const DAY_LABELS = [
  { num: 1, label: 'Mon' },
  { num: 2, label: 'Tue' },
  { num: 3, label: 'Wed' },
  { num: 4, label: 'Thu' },
  { num: 5, label: 'Fri' },
  { num: 6, label: 'Sat' },
  { num: 7, label: 'Sun' },
];

const DayPicker = ({
  selected,
  onChange,
}: {
  selected: number[];
  onChange: (days: number[]) => void;
}) => {
  const t = useAppTheme();
  const toggle = (day: number) => {
    if (selected.includes(day)) {
      onChange(selected.filter((d) => d !== day));
    } else {
      onChange([...selected, day].sort());
    }
  };
  return (
    <View style={{ gap: 6 }}>
      <AppText weight="medium" size="small" style={styles.fieldLabel}>
        Days of week
      </AppText>
      <View style={styles.dayRow}>
        {DAY_LABELS.map(({ num, label }) => {
          const active = selected.includes(num);
          return (
            <TouchableOpacity
              key={num}
              onPress={() => toggle(num)}
              activeOpacity={0.7}
              style={[
                styles.dayBtn,
                {
                  borderColor: active ? t.colors.accent : t.colors.border,
                  backgroundColor: active ? t.colors.accent : 'transparent',
                  borderRadius: t.radius.md,
                },
              ]}
            >
              <AppText
                size="small"
                weight={active ? 'bold' : 'regular'}
                color={active ? '#fff' : t.colors.textMuted}
              >
                {label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const buildSchedulePayload = (form: FormState): HabitSchedulePayload => {
  const base: HabitSchedulePayload = { mode: form.mode };

  if (form.mode === 'CUSTOM_INTERVAL' && form.intervalUnit) {
    base.intervalUnit = form.intervalUnit;
    const v = parseInt(form.intervalValue, 10);
    if (v > 0) base.intervalValue = v;
  }

  if (form.mode === 'SPECIFIC_DAYS') {
    if (form.daysOfWeek.length > 0) base.daysOfWeek = form.daysOfWeek;
  }

  if (form.mode === 'TIMES_PER_PERIOD') {
    const n = parseInt(form.timesPerPeriod, 10);
    if (n > 0) base.timesPerPeriod = n;
    if (form.periodUnit) base.periodUnit = form.periodUnit;
  }

  return base;
};

const styles = StyleSheet.create({
  stepRow: {
    flexDirection: 'row',
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  body: { flex: 1 },
  stepContent: { gap: 16 },
  fieldLabel: { marginBottom: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  dayRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dayBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  iconPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
  },
  docsPlaceholder: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  buttons: {
    flexDirection: 'row',
  },
  backBtn: { flex: 1 },
  nextBtn: { flex: 2 },
});
