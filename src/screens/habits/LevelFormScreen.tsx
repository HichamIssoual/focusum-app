import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton } from '@/components/ui/AppButton';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { useCreateLevel, useLevels, useUpdateLevel } from '@/hooks/useHabits';
import { HabitsStackParamList } from '@/navigation/MainTabs';
import { parseError } from '@/utils/error';

type Props = NativeStackScreenProps<HabitsStackParamList, 'LevelForm'>;

export const LevelFormScreen = ({ route, navigation }: Props) => {
  const { habitId, subHabitId, levelId } = route.params;
  const isEdit = Boolean(levelId);

  const { data: levels = [] } = useLevels(habitId, subHabitId);
  const existing = levels.find((l) => l.id === levelId);

  const createLevel = useCreateLevel();
  const updateLevel = useUpdateLevel();

  const [levelNumber, setLevelNumber] = useState('');
  const [label, setLabel] = useState('');
  const [points, setPoints] = useState('');
  const [targetValue, setTargetValue] = useState('');

  useEffect(() => {
    if (existing) {
      setLevelNumber(String(existing.levelNumber));
      setLabel(existing.label);
      setPoints(String(existing.points));
      setTargetValue(existing.targetValue != null ? String(existing.targetValue) : '');
    }
  }, [existing]);

  const handleSubmit = async () => {
    const num = parseInt(levelNumber, 10);
    const pts = parseInt(points, 10);

    if (!num || num < 1) {
      Alert.alert('Validation', 'Level number must be a positive integer.');
      return;
    }
    if (!label.trim()) {
      Alert.alert('Validation', 'Label is required.');
      return;
    }
    if (isNaN(pts) || pts < 0) {
      Alert.alert('Validation', 'Points must be a non-negative integer.');
      return;
    }

    const tv = targetValue.trim() ? parseInt(targetValue, 10) : undefined;
    if (targetValue.trim() && (!tv || tv < 1)) {
      Alert.alert('Validation', 'Target value must be a positive integer.');
      return;
    }

    const payload = {
      levelNumber: num,
      label: label.trim(),
      points: pts,
      ...(tv != null ? { targetValue: tv } : {}),
    };

    try {
      if (isEdit) {
        await updateLevel.mutateAsync({ habitId, subHabitId, levelId: levelId!, payload });
      } else {
        await createLevel.mutateAsync({ habitId, subHabitId, payload });
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  const isSaving = createLevel.isPending || updateLevel.isPending;

  return (
    <AppScreen scroll>
      <View style={styles.form}>
        <AppTextInput
          label="Level number"
          value={levelNumber}
          onChangeText={setLevelNumber}
          keyboardType="number-pad"
          placeholder="1"
          helper="Must be unique within this sub-habit."
        />
        <AppTextInput
          label="Label"
          value={label}
          onChangeText={setLabel}
          placeholder="e.g. Bronze"
        />
        <AppTextInput
          label="Points (reward)"
          value={points}
          onChangeText={setPoints}
          keyboardType="number-pad"
          placeholder="1"
        />
        <AppTextInput
          label="Target value (optional)"
          value={targetValue}
          onChangeText={setTargetValue}
          keyboardType="number-pad"
          placeholder=""
          helper="Numeric target to reach this level."
        />

        <AppButton
          label={isEdit ? 'Save changes' : 'Add level'}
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
  submitBtn: { marginTop: 8 },
});
