/**
 * TaskFormScreen  create / edit a task
 * Uses react-hook-form + Zod for validation
 * Step wizard: Basics  Scheduling  Classify  Details
 */
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppProgressBar } from '@/components/ui/AppProgressBar';
import { AppDatePicker } from '@/components/ui/AppDatePicker';
import { ColorSwatchPicker } from '@/components/tasks/ColorSwatchPicker';
import { RecurrencePicker, RecurrenceValue } from '@/components/tasks/RecurrencePicker';
import {
  useCreateTask,
  useLabels,
  useProjects,
  useTask,
  useUpdateTask,
} from '@/hooks/useTasks';
import { TasksStackParamList } from '@/navigation/MainTabs';
import { toISODate } from '@/utils/date';
import { parseError } from '@/utils/error';
import { decodeRecurrenceRule, encodeRecurrenceRule } from '@/utils/recurrence';
import { useAppTheme } from '@/theme';
import { Label, Project } from '@/types';
import { useAuth } from '@/hooks/useAuth';

type Props = NativeStackScreenProps<TasksStackParamList, 'TaskForm'>;

// --- Schema ---
const schema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  description: z.string().max(2000).optional(),
  priority: z.number().min(1).max(4).optional(),
  estimatedPomodoros: z.string().optional(),
  projectId: z.string().nullable().optional(),
  parentTaskId: z.string().nullable().optional(),
  labelIds: z.array(z.string()).optional(),
});
type FormValues = z.infer<typeof schema>;

const STEPS = ['Basics', 'Scheduling', 'Classify', 'Details'] as const;
const STEP_COUNT = STEPS.length;

export const TaskFormScreen = ({ route, navigation }: Props) => {
  const t = useAppTheme();
  const { user } = useAuth();
  const { taskId, parentTaskId: initialParentId } = route.params ?? {};
  const isEdit = Boolean(taskId);

  const { data: existingTask } = useTask(taskId);
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const { data: projects = [] } = useProjects();
  const { data: labels = [] } = useLabels();

  const [stepIndex, setStepIndex] = useState(0);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [recurrence, setRecurrence] = useState<RecurrenceValue>({
    freq: null,
    interval: null,
  });

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      priority: 4,
      estimatedPomodoros: '',
      projectId: null,
      parentTaskId: initialParentId ?? null,
      labelIds: [],
    },
  });

  // Populate form when editing
  useEffect(() => {
    if (existingTask) {
      reset({
        title: existingTask.title,
        description: existingTask.description ?? '',
        priority: existingTask.priority,
        estimatedPomodoros: existingTask.estimatedPomodoros
          ? String(existingTask.estimatedPomodoros)
          : '',
        projectId: existingTask.projectId ?? null,
        parentTaskId: existingTask.parentTaskId ?? null,
        labelIds: existingTask.labels?.map((l) => l.id) ?? [],
      });
      if (existingTask.dueDate) {
        const d = new Date(existingTask.dueDate);
        if (!isNaN(d.getTime())) setDueDate(d);
      }
      setRecurrence(decodeRecurrenceRule(existingTask.recurrenceRule));
    }
  }, [existingTask]);

  const onSubmit = handleSubmit(async (values) => {
    if (recurrence.freq && !dueDate) {
      Alert.alert(
        'Validation',
        'A due date is required when setting a recurrence rule.',
      );
      return;
    }

    const recurrenceRule = encodeRecurrenceRule(recurrence);
    const estimatedPomodoros = values.estimatedPomodoros
      ? parseInt(values.estimatedPomodoros, 10) || null
      : null;

    const payload = {
      title: values.title.trim(),
      description: values.description?.trim() || null,
      priority: values.priority,
      dueDate: dueDate && !isNaN(dueDate.getTime()) ? toISODate(dueDate) : null,
      dueTimezone: dueDate && !isNaN(dueDate.getTime())
        ? (user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone)
        : null,
      recurrenceRule,
      estimatedPomodoros,
      projectId: values.projectId ?? null,
      parentTaskId: values.parentTaskId ?? null,
      labelIds: values.labelIds,
    };

    try {
      if (isEdit) {
        await updateTask.mutateAsync({ id: taskId!, payload });
      } else {
        await createTask.mutateAsync(payload);
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  });

  const isSaving = createTask.isPending || updateTask.isPending;
  const progress = (stepIndex + 1) / STEP_COUNT;

  return (
    <AppScreen>
      {/* Progress */}
      <View style={{ gap: t.spacing.xs, marginBottom: t.spacing.md }}>
        <AppProgressBar progress={progress} height={3} />
        <AppText muted size="small">
          Step {stepIndex + 1} of {STEP_COUNT} — {STEPS[stepIndex]}
        </AppText>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ gap: t.spacing.md, paddingBottom: t.spacing.xl }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Step 0: Basics */}
        {stepIndex === 0 && (
          <Controller
            control={control}
            name="title"
            render={({ field: { onChange, value } }) => (
              <View style={{ gap: t.spacing.md }}>
                <AppTextInput
                  label="Title *"
                  value={value}
                  onChangeText={onChange}
                  placeholder="What needs to be done?"
                  autoFocus
                  error={errors.title?.message}
                />
                <Controller
                  control={control}
                  name="description"
                  render={({ field: f }) => (
                    <AppTextInput
                      label="Description"
                      value={f.value}
                      onChangeText={f.onChange}
                      placeholder="Optional details…"
                      multiline
                      numberOfLines={4}
                      style={{ minHeight: 100, textAlignVertical: 'top' }}
                    />
                  )}
                />
              </View>
            )}
          />
        )}

        {/* Step 1: Scheduling */}
        {stepIndex === 1 && (
          <View style={{ gap: t.spacing.md }}>
            <AppDatePicker
              label="Due date"
              value={dueDate}
              onChange={(d) =>
                setDueDate(d && !isNaN(d.getTime()) ? d : null)
              }
            />
            <View
              style={{
                height: 1,
                backgroundColor: t.colors.border,
                marginVertical: t.spacing.sm,
              }}
            />
            <RecurrencePicker value={recurrence} onChange={setRecurrence} />
          </View>
        )}

        {/* Step 2: Classify */}
        {stepIndex === 2 && (
          <View style={{ gap: t.spacing.md }}>
            <AppText weight="medium">Project</AppText>
            <Controller
              control={control}
              name="projectId"
              render={({ field }) => (
                <View style={styles.chipRow}>
                  <SelectChip
                    label="None"
                    active={field.value === null || field.value === undefined}
                    onPress={() => field.onChange(null)}
                  />
                  {projects.map((p) => (
                    <SelectChip
                      key={p.id}
                      label={p.name}
                      color={p.color ?? undefined}
                      active={field.value === p.id}
                      onPress={() => field.onChange(p.id)}
                    />
                  ))}
                </View>
              )}
            />
            <View style={{ height: 1, backgroundColor: t.colors.border }} />
            <AppText weight="medium">Labels</AppText>
            <Controller
              control={control}
              name="labelIds"
              render={({ field }) => (
                <View style={styles.chipRow}>
                  {labels.map((l) => (
                    <SelectChip
                      key={l.id}
                      label={l.name}
                      color={l.color ?? undefined}
                      active={(field.value ?? []).includes(l.id)}
                      onPress={() =>
                        field.onChange(
                          (field.value ?? []).includes(l.id)
                            ? (field.value ?? []).filter((id) => id !== l.id)
                            : [...(field.value ?? []), l.id],
                        )
                      }
                      multiSelect
                    />
                  ))}
                  {labels.length === 0 && (
                    <AppText muted size="small">
                      No labels yet. Create some in Settings › Labels.
                    </AppText>
                  )}
                </View>
              )}
            />
          </View>
        )}

        {/* Step 3: Details */}
        {stepIndex === 3 && (
          <View style={{ gap: t.spacing.md }}>
            <AppText weight="medium">Priority</AppText>
            <Controller
              control={control}
              name="priority"
              render={({ field }) => (
                <View style={styles.chipRow}>
                  {[1, 2, 3, 4].map((p) => (
                    <SelectChip
                      key={p}
                      label={['P1 — Critical', 'P2 — High', 'P3 — Normal', 'P4 — Low'][p - 1]}
                      active={field.value === p}
                      onPress={() => field.onChange(p)}
                    />
                  ))}
                </View>
              )}
            />
            <View style={{ height: 1, backgroundColor: t.colors.border }} />
            <Controller
              control={control}
              name="estimatedPomodoros"
              render={({ field }) => (
                <AppTextInput
                  label="Estimated pomodoros"
                  value={field.value}
                  onChangeText={field.onChange}
                  placeholder="e.g. 2"
                  keyboardType="number-pad"
                  helper="How many 25-min sessions do you expect?"
                />
              )}
            />
          </View>
        )}
      </ScrollView>

      {/* Navigation controls */}
      <View
        style={[
          styles.footer,
          {
            borderTopColor: t.colors.border,
            paddingTop: t.spacing.md,
          },
        ]}
      >
        {stepIndex > 0 ? (
          <TouchableOpacity
            style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.xs, paddingVertical: t.spacing.sm }}
            onPress={() => setStepIndex((i) => i - 1)}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={20}
              color={t.colors.textMuted}
            />
            <AppText muted>Back</AppText>
          </TouchableOpacity>
        ) : (
          <View />
        )}

        {stepIndex < STEP_COUNT - 1 ? (
          <AppButton
            label="Next"
            onPress={() => setStepIndex((i) => i + 1)}
            style={{ minWidth: 120 }}
          />
        ) : (
          <AppButton
            label={isEdit ? 'Save' : 'Create Task'}
            onPress={onSubmit}
            loading={isSaving}
            style={{ minWidth: 120 }}
          />
        )}
      </View>
    </AppScreen>
  );
};

// --- Shared SelectChip ---
const SelectChip = ({
  label,
  active,
  onPress,
  color,
  multiSelect,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  color?: string;
  multiSelect?: boolean;
}) => {
  const t = useAppTheme();
  const accentColor = color ?? t.colors.accent;
  return (
    <TouchableOpacity
      style={[
        styles.chip,
        {
          borderColor: active ? accentColor : t.colors.border,
          borderRadius: t.radius.pill,
          paddingHorizontal: t.spacing.sm,
          paddingVertical: t.spacing.xs,
        },
        active && { backgroundColor: accentColor + '22' },
      ]}
      onPress={onPress}
    >
      {color && (
        <View style={[styles.colorDot, { backgroundColor: color }]} />
      )}
      <AppText
        size="small"
        weight={active ? 'semibold' : 'regular'}
        color={active ? accentColor : t.colors.textMuted}
      >
        {label}
      </AppText>
      {multiSelect && active && (
        <MaterialCommunityIcons name="check" size={12} color={accentColor} />
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, gap: 4 },
  colorDot: { width: 8, height: 8, borderRadius: 4 },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
  },
});
