import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { useCreateSubHabit, useSubHabits, useUpdateSubHabit } from '@/hooks/useHabits';
import { HabitsStackParamList } from '@/navigation/MainTabs';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<HabitsStackParamList, 'SubHabitForm'>;

export const SubHabitFormScreen = ({ route, navigation }: Props) => {
  const { habitId, subHabitId } = route.params;
  const isEdit = Boolean(subHabitId);
  const t = useAppTheme();

  const { data: subHabits = [] } = useSubHabits(habitId);
  const existing = subHabits.find((s) => s.id === subHabitId);

  const createSubHabit = useCreateSubHabit();
  const updateSubHabit = useUpdateSubHabit();

  const [title, setTitle] = useState('');
  const [order, setOrder] = useState('0');
  const [hasMinimum, setHasMinimum] = useState(false);

  useEffect(() => {
    if (existing) {
      setTitle(existing.title);
      setOrder(String(existing.order));
      setHasMinimum(existing.hasMinimum);
    }
  }, [existing]);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Validation', 'Title is required.');
      return;
    }
    const orderNum = parseInt(order, 10);
    const payload = {
      title: title.trim(),
      order: isNaN(orderNum) ? 0 : orderNum,
      hasMinimum,
    };
    try {
      if (isEdit) {
        await updateSubHabit.mutateAsync({ habitId, subHabitId: subHabitId!, payload });
      } else {
        await createSubHabit.mutateAsync({ habitId, payload });
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  const isSaving = createSubHabit.isPending || updateSubHabit.isPending;

  return (
    <AppScreen scroll>
      <View style={styles.form}>
        <AppTextInput
          label="Title"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Morning pages"
        />
        <AppTextInput
          label="Order"
          value={order}
          onChangeText={setOrder}
          keyboardType="number-pad"
          placeholder="0"
          helper="Lower numbers appear first."
        />

        {/* hasMinimum toggle */}
        <View style={[styles.row, { borderColor: t.colors.border }]}>
          <View style={styles.rowLabel}>
            <AppText weight="medium">Minimum required</AppText>
            <AppText muted size="small">
              Mark this sub-habit as a minimum requirement to complete the elastic habit.
            </AppText>
          </View>
          <Switch
            value={hasMinimum}
            onValueChange={setHasMinimum}
            trackColor={{ false: t.colors.surfaceAlt, true: t.colors.accent + '66' }}
            thumbColor={hasMinimum ? t.colors.accent : t.colors.textMuted}
          />
        </View>

        <AppButton
          label={isEdit ? 'Save changes' : 'Add sub-habit'}
          onPress={handleSubmit}
          loading={isSaving}
          style={styles.submitBtn}
        />
      </View>
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  form: { gap: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 12,
  },
  rowLabel: { flex: 1, gap: 4 },
  submitBtn: { marginTop: 8 },
});
