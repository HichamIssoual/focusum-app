import { Alert, FlatList, RefreshControl, StyleSheet, TouchableOpacity, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppBadge } from '@/components/ui/AppBadge';
import { useDeleteLevel, useLevels } from '@/hooks/useHabits';
import { HabitsStackParamList } from '@/navigation/MainTabs';
import { parseError } from '@/utils/error';
import { useAppTheme } from '@/theme';

type Props = NativeStackScreenProps<HabitsStackParamList, 'Levels'>;

export const LevelsScreen = ({ route, navigation }: Props) => {
  const { habitId, subHabitId } = route.params;
  const { data: levels = [], isFetching, refetch } = useLevels(habitId, subHabitId);
  const t = useAppTheme();

  const deleteLevel = useDeleteLevel();

  const handleDelete = (levelId: string) => {
    Alert.alert('Delete level?', 'This level will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteLevel.mutateAsync({ habitId, subHabitId, levelId });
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
        data={levels}
        keyExtractor={(lv) => lv.id}
        renderItem={({ item }) => (
          <AppCard padded>
            <View style={styles.row}>
              <View style={[styles.levelBadge, { backgroundColor: t.colors.accent + '22' }]}>
                <AppText size="small" weight="bold" style={{ color: t.colors.accent }}>
                  L{item.levelNumber}
                </AppText>
              </View>
              <View style={styles.info}>
                <AppText weight="medium">{item.label}</AppText>
                <View style={styles.metaRow}>
                  <AppBadge label={`${item.points} pts`} tone="accent" />
                  {item.targetValue != null && (
                    <AppBadge label={`Target: ${item.targetValue}`} tone="muted" />
                  )}
                </View>
              </View>
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.action}
                  onPress={() =>
                    navigation.navigate('LevelForm', { habitId, subHabitId, levelId: item.id })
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
              <MaterialCommunityIcons name="stairs" size={48} color={t.colors.textSubtle} />
              <AppText muted style={{ marginTop: t.spacing.xs }}>No levels yet</AppText>
            </View>
          ) : null
        }
        ListFooterComponent={
          <AppButton
            label="Add level"
            onPress={() => navigation.navigate('LevelForm', { habitId, subHabitId })}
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
  levelBadge: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 4 },
  metaRow: { flexDirection: 'row', gap: 6 },
  actions: { flexDirection: 'row', gap: 6 },
  action: { padding: 4 },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
    paddingVertical: 32,
  },
});
