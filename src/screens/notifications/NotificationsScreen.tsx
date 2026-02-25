import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppDivider } from '@/components/ui/AppDivider';
import { EmptyState } from '@/components/app/EmptyState';
import { NotificationItem } from '@/components/app/NotificationItem';
import {
  useNotifications,
  useMarkAsRead,
  useMarkAllAsRead,
  useDeleteNotification,
  useClearAll,
  useUnreadCount,
} from '@/hooks/useNotifications';
import { useAppTheme } from '@/theme';
import type { AppNotification, NotificationType } from '@/types';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'TASK_DUE_REMINDER', label: 'Tasks' },
  { key: 'HABIT_REMINDER', label: 'Habits' },
  { key: 'POMODORO_COMPLETE', label: 'Pomodoro' },
  { key: 'SYSTEM_ANNOUNCEMENT', label: 'System' },
] as const;

type FilterKey = (typeof FILTER_TABS)[number]['key'];

export const NotificationsScreen = () => {
  const t = useAppTheme();
  const navigation = useNavigation<any>();
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const params =
    activeFilter === 'all'
      ? {}
      : activeFilter === 'unread'
      ? { isRead: false }
      : { type: activeFilter as NotificationType };

  const { data, isLoading, refetch } = useNotifications({ limit: 50, ...params });
  const { data: countData } = useUnreadCount();
  const markAsRead = useMarkAsRead();
  const markAllAsRead = useMarkAllAsRead();
  const deleteNotif = useDeleteNotification();
  const clearAll = useClearAll();

  const items: AppNotification[] = data?.items ?? [];
  const unreadCount = countData?.count ?? 0;

  const handlePress = useCallback(
    (n: AppNotification) => {
      if (!n.isRead) markAsRead.mutate(n.id);
      // Navigate to relevant screen if data payload present
      const d = n.data as Record<string, string> | null | undefined;
      if (d?.taskId) {
        navigation.navigate('TaskDetail', { taskId: d.taskId });
      } else if (d?.habitId) {
        navigation.navigate('HabitDetail', { habitId: d.habitId });
      }
    },
    [markAsRead, navigation],
  );

  const confirmClearAll = () => {
    Alert.alert('Clear all notifications', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => clearAll.mutate() },
    ]);
  };

  const renderRightActions = useCallback(
    (item: AppNotification) => (
      <TouchableOpacity
        onPress={() => deleteNotif.mutate(item.id)}
        style={[
          styles.swipeAction,
          { backgroundColor: t.colors.danger, borderRadius: t.radius.md },
        ]}
      >
        <MaterialCommunityIcons name="trash-can-outline" size={22} color="#fff" />
      </TouchableOpacity>
    ),
    [deleteNotif, t],
  );

  return (
    <AppScreen>
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: t.spacing.md,
            paddingVertical: t.spacing.sm,
            borderBottomColor: t.colors.border,
          },
        ]}
      >
        <AppText size="heading" weight="bold">
          Notifications
          {unreadCount > 0 ? (
            <AppText size="heading" weight="bold" color={t.colors.accent}>
              {' '}({unreadCount})
            </AppText>
          ) : null}
        </AppText>
        <View style={styles.headerActions}>
          {unreadCount > 0 && (
            <TouchableOpacity
              onPress={() => markAllAsRead.mutate({})}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <AppText size="small" color={t.colors.accent} weight="medium">
                Mark all read
              </AppText>
            </TouchableOpacity>
          )}
          {items.length > 0 && (
            <TouchableOpacity
              onPress={confirmClearAll}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              style={{ marginLeft: t.spacing.md }}
            >
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={20}
                color={t.colors.textMuted}
              />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => navigation.navigate('NotificationPreferences')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{ marginLeft: t.spacing.sm }}
          >
            <MaterialCommunityIcons
              name="tune-vertical"
              size={20}
              color={t.colors.textMuted}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter chips */}
      <View
        style={[
          styles.filterRow,
          {
            paddingHorizontal: t.spacing.md,
            paddingVertical: t.spacing.sm,
            gap: t.spacing.xs,
            borderBottomColor: t.colors.border,
          },
        ]}
      >
        {FILTER_TABS.map((tab) => {
          const active = activeFilter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveFilter(tab.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? t.colors.accent : t.colors.surfaceAlt,
                  borderRadius: t.radius.pill,
                  paddingHorizontal: t.spacing.sm,
                  paddingVertical: 4,
                },
              ]}
            >
              <AppText
                size="small"
                weight={active ? 'semibold' : 'regular'}
                color={active ? '#fff' : t.colors.textMuted}
              >
                {tab.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* List */}
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refetch}
            tintColor={t.colors.accent}
          />
        }
        ItemSeparatorComponent={() => (
          <AppDivider />
        )}
        renderItem={({ item }) => (
          <Swipeable renderRightActions={() => renderRightActions(item)}>
            <NotificationItem notification={item} onPress={() => handlePress(item)} />
          </Swipeable>
        )}
        ListEmptyComponent={
          !isLoading ? (
            <EmptyState
              icon={
                <MaterialCommunityIcons
                  name="bell-outline"
                  size={48}
                  color={t.colors.textSubtle}
                />
              }
              title="All caught up"
              message="No notifications to show"
            />
          ) : null
        }
        contentContainerStyle={items.length === 0 ? styles.emptyContainer : undefined}
        showsVerticalScrollIndicator={false}
      />
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  chip: { alignItems: 'center', justifyContent: 'center' },
  swipeAction: {
    width: 64,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
    marginRight: 4,
  },
  emptyContainer: { flexGrow: 1 },
});
