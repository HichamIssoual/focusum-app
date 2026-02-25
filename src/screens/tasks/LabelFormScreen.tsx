import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AppScreen } from '@/components/ui/AppScreen';
import { ColorSwatchPicker, COLOR_SWATCHES } from '@/components/tasks/ColorSwatchPicker';
import { useCreateLabel, useLabels, useUpdateLabel } from '@/hooks/useTasks';
import { TasksStackParamList } from '@/navigation/MainTabs';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<TasksStackParamList, 'LabelForm'>;

export const LabelFormScreen = ({ route, navigation }: Props) => {
  const t = useAppTheme();
  const { labelId } = route.params ?? {};
  const isEdit = Boolean(labelId);

  const { data: labels = [] } = useLabels();
  const existing = labels.find((l) => l.id === labelId);

  const createLabel = useCreateLabel();
  const updateLabel = useUpdateLabel();

  const [name, setName] = useState('');
  const [color, setColor] = useState(COLOR_SWATCHES[3]);

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setColor(existing.color ?? COLOR_SWATCHES[3]);
    }
  }, [existing]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Label name is required.');
      return;
    }
    try {
      if (isEdit && labelId) {
        await updateLabel.mutateAsync({ id: labelId, payload: { name: name.trim(), color } });
      } else {
        await createLabel.mutateAsync({ name: name.trim(), color });
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  const isSaving = createLabel.isPending || updateLabel.isPending;

  return (
    <AppScreen scroll>
      <View style={{ gap: t.spacing.lg }}>
        <AppTextInput
          label="Label name *"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Urgent, Later, #Home"
          autoFocus
        />

        <View style={{ gap: t.spacing.sm }}>
          <AppText weight="medium">Color</AppText>
          <ColorSwatchPicker value={color} onChange={setColor} />
        </View>

        {name.trim().length > 0 && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: t.spacing.sm,
              padding: t.spacing.md,
              backgroundColor: t.colors.surface,
              borderRadius: t.radius.md,
              borderLeftWidth: 3,
              borderLeftColor: color,
            }}
          >
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
            <AppText weight="medium">{name.trim()}</AppText>
          </View>
        )}

        <AppButton
          label={isEdit ? 'Save Label' : 'Create Label'}
          onPress={handleSave}
          loading={isSaving}
        />
      </View>
    </AppScreen>
  );
};
