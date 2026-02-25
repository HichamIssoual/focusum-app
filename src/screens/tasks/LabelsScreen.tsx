import { Alert, FlatList, RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppFAB } from '@/components/ui/AppFAB';
import { AppScreen } from '@/components/ui/AppScreen';
import { EmptyState } from '@/components/app/EmptyState';
import { useDeleteLabel, useLabels } from '@/hooks/useTasks';
import { TasksStackParamList } from '@/navigation/MainTabs';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';
import { Label } from '@/types';

export const LabelsScreen = () => {
  const t = useAppTheme();
  const navigation =
    useNavigation<NativeStackNavigationProp<TasksStackParamList>>();
  const { data: labels = [], isFetching, refetch } = useLabels();
  const deleteLabel = useDeleteLabel();

  const handleDelete = (label: Label) => {
    Alert.alert(
      'Delete label?',
      `"${label.name}" will be removed from all tasks.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteLabel.mutateAsync(label.id);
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
        data={labels}
        keyExtractor={(l) => l.id}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={refetch}
            tintColor={t.colors.accent}
          />
        }
        renderItem={({ item }) => (
          <AppCard style={styles.row}>
            <View
              style={[
                styles.colorBadge,
                { backgroundColor: item.color ?? t.colors.accent },
              ]}
            />
            <AppText weight="medium" style={styles.name}>
              {item.name}
            </AppText>
            <TouchableOpacity
              style={styles.action}
              onPress={() =>
                navigation.navigate('LabelForm', { labelId: item.id })
              }
            >
              <MaterialCommunityIcons
                name="pencil-outline"
                size={18}
                color={t.colors.textMuted}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.action}
              onPress={() => handleDelete(item)}
            >
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={18}
                color={t.colors.danger}
              />
            </TouchableOpacity>
          </AppCard>
        )}
        ItemSeparatorComponent={() => (
          <View style={{ height: t.spacing.sm }} />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="tag-outline"
            title="No labels yet"
            message="Tap + to create your first label"
          />
        }
        contentContainerStyle={{ paddingBottom: 80 }}
      />
      <AppFAB onPress={() => navigation.navigate('LabelForm', {})} />
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  colorBadge: { width: 12, height: 12, borderRadius: 6 },
  name: { flex: 1 },
  action: { padding: 6 },
});
