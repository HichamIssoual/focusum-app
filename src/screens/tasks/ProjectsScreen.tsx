import { Alert, FlatList, RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppFAB } from '@/components/ui/AppFAB';
import { AppScreen } from '@/components/ui/AppScreen';
import { EmptyState } from '@/components/app/EmptyState';
import {
  useDeleteProject,
  useProjects,
  useUpdateProject,
} from '@/hooks/useTasks';
import { TasksStackParamList } from '@/navigation/MainTabs';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';
import { Project } from '@/types';

export const ProjectsScreen = () => {
  const t = useAppTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<TasksStackParamList>>();

  const { data: projects = [], isFetching, refetch } = useProjects({ includeArchived: true });
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  const handleArchiveToggle = (project: Project) => {
    Alert.alert(
      project.isArchived ? 'Unarchive project?' : 'Archive project?',
      `"${project.name}" will be ${project.isArchived ? 'restored' : 'archived'}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: project.isArchived ? 'Unarchive' : 'Archive',
          onPress: async () => {
            try {
              await updateProject.mutateAsync({
                id: project.id,
                payload: { isArchived: !project.isArchived },
              });
            } catch (e) {
              Alert.alert('Error', parseError(e));
            }
          },
        },
      ],
    );
  };

  const handleDelete = (project: Project) => {
    Alert.alert(
      'Delete project?',
      `"${project.name}" will be permanently deleted. Tasks in this project will remain.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteProject.mutateAsync(project.id);
            } catch (e) {
              Alert.alert('Error', parseError(e));
            }
          },
        },
      ],
    );
  };

  return (
    <AppScreen>
      <FlatList
        data={projects}
        keyExtractor={(p) => p.id}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={refetch}
            tintColor={t.colors.accent}
          />
        }
        renderItem={({ item }) => (
          <AppCard
            accentColor={item.color ?? undefined}
            accentSide
            style={styles.row}
          >
            <View style={[styles.colorBadge, { backgroundColor: item.color ?? t.colors.accent }]} />
            <View style={styles.info}>
              <AppText weight="medium" color={item.isArchived ? t.colors.textMuted : t.colors.text}>
                {item.name}
              </AppText>
              {item.isArchived && (
                <AppText size="small" muted>Archived</AppText>
              )}
            </View>
            <TouchableOpacity
              style={styles.action}
              onPress={() => navigation.navigate('ProjectForm', { projectId: item.id })}
            >
              <MaterialCommunityIcons name="pencil-outline" size={18} color={t.colors.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.action} onPress={() => handleArchiveToggle(item)}>
              <MaterialCommunityIcons name="archive-outline" size={18} color={t.colors.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.action} onPress={() => handleDelete(item)}>
              <MaterialCommunityIcons name="trash-can-outline" size={18} color={t.colors.danger} />
            </TouchableOpacity>
          </AppCard>
        )}
        ItemSeparatorComponent={() => <View style={{ height: t.spacing.sm }} />}
        ListEmptyComponent={
          <EmptyState
            icon="folder-outline"
            title="No projects yet"
            message="Tap + to create your first project"
          />
        }
        contentContainerStyle={{ paddingBottom: 80 }}
      />
      <AppFAB onPress={() => navigation.navigate('ProjectForm', {})} />
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  colorBadge: { width: 12, height: 12, borderRadius: 6 },
  info: { flex: 1 },
  action: { padding: 6 },
});


