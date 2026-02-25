import { Alert, FlatList, RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppBadge } from '@/components/ui/AppBadge';
import { useDeleteSubHabit, useSubHabits } from '@/hooks/useHabits';
import { HabitsStackParamList } from '@/navigation/MainTabs';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<HabitsStackParamList, 'SubHabits'>;

export const SubHabitsScreen = ({ route, navigation }: Props) => {
  const { habitId } = route.params;
  const { data: subHabits = [], isFetching, refetch } = useSubHabits(habitId);
  const t = useAppTheme();

  const deleteSubHabit = useDeleteSubHabit();

  const handleDelete = (subHabitId: string) => {
    Alert.alert('Delete sub-habit?', 'All associated logs and levels will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteSubHabit.mutateAsync({ habitId, subHabitId });
          } catch (e) {
            Alert.alert('Error', parseError(e));
          }
        },
      },
    ]);
  };

  return (
    <AppScreen>
      <FlatList
        data={subHabits}
        keyExtractor={(sh) => sh.id}
        renderItem={({ item }) => (
          <AppCard padded>
            <View style={styles.row}>
              <View style={[styles.iconCircle, { backgroundColor: t.colors.accent + '18' }]}>
                <MaterialCommunityIcons name="layers-outline" size={20} color={t.colors.accent} />
              </View>
              <View style={styles.info}>
                <View style={styles.titleRow}>
                  <AppText weight="medium" style={{ flex: 1 }}>{item.title}</AppText>
                  {item.hasMinimum && <AppBadge label="Required" tone="warning" />}
                </View>
                <AppText muted size="small">
                  Order: {item.order}
                </AppText>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.action}
                  onPress={() =>
                    navigation.navigate('Levels', { habitId, subHabitId: item.id })
                  }
                >
                  <MaterialCommunityIcons name="stairs" size={18} color={t.colors.accent} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.action}
                  onPress={() =>
                    navigation.navigate('SubHabitForm', { habitId, subHabitId: item.id })
                  }
                >
                  <MaterialCommunityIcons name="pencil-outline" size={18} color={t.colors.textMuted} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.action}
                  onPress={() => handleDelete(item.id)}
                >
                  <MaterialCommunityIcons name="trash-can-outline" size={18} color={t.colors.danger} />
                </TouchableOpacity>
              </View>
            </View>
          </AppCard>
        )}
        ItemSeparatorComponent={() => <View style={{ height: t.spacing.sm }} />}
        ListEmptyComponent={
          !isFetching ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="layers-off-outline" size={48} color={t.colors.textSubtle} />
              <AppText muted style={{ marginTop: t.spacing.xs }}>No sub-habits yet</AppText>
            </View>
          ) : null
        }
        ListFooterComponent={
          <AppButton
            label="Add sub-habit"
            onPress={() => navigation.navigate('SubHabitForm', { habitId })}
            icon={<MaterialCommunityIcons name="plus" size={18} color="#fff" />}
            style={{ marginTop: t.spacing.lg }}
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={refetch}
            tintColor={t.colors.accent}
          />
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  list: { paddingBottom: 32 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  info: { flex: 1, gap: 2 },
  actions: { flexDirection: 'row', gap: 6 },
  action: { padding: 4 },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    paddingVertical: 32,
  },
});
