import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/ui/AppText';
import { AppButton } from '@/components/ui/AppButton';
import { AppTextInput } from '@/components/ui/AppTextInput';
import { AppScreen } from '@/components/ui/AppScreen';
import { ColorSwatchPicker, COLOR_SWATCHES } from '@/components/tasks/ColorSwatchPicker';
import { useCreateProject, useProjects, useUpdateProject } from '@/hooks/useTasks';
import { TasksStackParamList } from '@/navigation/MainTabs';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<TasksStackParamList, 'ProjectForm'>;

export const ProjectFormScreen = ({ route, navigation }: Props) => {
  const t = useAppTheme();
  const { projectId } = route.params ?? {};
  const isEdit = Boolean(projectId);

  const { data: projects = [] } = useProjects({ includeArchived: true });
  const existing = projects.find((p) => p.id === projectId);

  const createProject = useCreateProject();
  const updateProject = useUpdateProject();

  const [name, setName] = useState('');
  const [color, setColor] = useState(COLOR_SWATCHES[0]);

  useEffect(() => {
    if (existing) {
      setName(existing.name);
      setColor(existing.color ?? COLOR_SWATCHES[0]);
    }
  }, [existing]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Project name is required.');
      return;
    }
    try {
      if (isEdit && projectId) {
        await updateProject.mutateAsync({ id: projectId, payload: { name: name.trim(), color } });
      } else {
        await createProject.mutateAsync({ name: name.trim(), color });
      }
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', parseError(e));
    }
  };

  const isSaving = createProject.isPending || updateProject.isPending;

  return (
    <AppScreen scroll>
      <View style={{ gap: t.spacing.lg }}>
        <AppTextInput
          label="Project name *"
          value={name}
          onChangeText={setName}
          placeholder="e.g. Work, Personal"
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
            }}
          >
            <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: color }} />
            <AppText weight="medium">{name.trim()}</AppText>
          </View>
        )}

        <AppButton
          label={isEdit ? 'Save Project' : 'Create Project'}
          onPress={handleSave}
          loading={isSaving}
        />
      </View>
    </AppScreen>
  );
};
