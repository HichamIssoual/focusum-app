import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { notificationApi } from '@/api/endpoints/notifications';
import type { NotificationListParams, RegisterDevicePayload, UpdatePreferencePayload, UpdateSettingsPayload } from '@/api/types';
import type { AppNotification, NotificationPreference, NotificationType } from '@/types';

// ─── Query Key Factory ──────────────────────────────────────────────────────
export const notifKeys = {
  all: ['notifications'] as const,
  list: (params?: NotificationListParams) =>
    [...notifKeys.all, 'list', params ?? {}] as const,
  unreadCount: ['notifications', 'unreadCount'] as const,
  preferences: ['notifications', 'preferences'] as const,
  settings: ['notifications', 'settings'] as const,
  devices: ['notifications', 'devices'] as const,
};

// ─── Query Hooks ────────────────────────────────────────────────────────────
export const useNotifications = (params?: NotificationListParams) =>
  useQuery({
    queryKey: notifKeys.list(params),
    queryFn: () => notificationApi.list(params),
  });

export const useUnreadCount = () =>
  useQuery({
    queryKey: notifKeys.unreadCount,
    queryFn: notificationApi.getUnreadCount,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

export const useNotificationPreferences = () =>
  useQuery({
    queryKey: notifKeys.preferences,
    queryFn: notificationApi.getPreferences,
  });

export const useNotificationSettings = () =>
  useQuery({
    queryKey: notifKeys.settings,
    queryFn: notificationApi.getSettings,
  });

// ─── Mutation Hooks ─────────────────────────────────────────────────────────
export const useMarkAsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.markAsRead,
    onSuccess: (updated) => {
      // Patch list caches
      qc.setQueriesData<any>({ queryKey: notifKeys.all }, (old: any) => {
        if (!old?.items) return old;
        return {
          ...old,
          items: old.items.map((n: AppNotification) =>
            n.id === updated.id ? { ...n, isRead: true, readAt: updated.readAt } : n,
          ),
        };
      });
      // Decrement unread count
      qc.setQueryData<{ count: number }>(notifKeys.unreadCount, (old) =>
        old ? { count: Math.max(0, old.count - 1) } : { count: 0 },
      );
    },
  });
};

export const useMarkAllAsRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ type }: { type?: NotificationType } = {}) =>
      notificationApi.markAllAsRead(type),
    onSuccess: () => {
      qc.setQueriesData<any>({ queryKey: notifKeys.all }, (old: any) => {
        if (!old?.items) return old;
        return {
          ...old,
          items: old.items.map((n: AppNotification) => ({ ...n, isRead: true })),
        };
      });
      qc.setQueryData(notifKeys.unreadCount, { count: 0 });
    },
  });
};

export const useDeleteNotification = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.deleteOne,
    onSuccess: (_, id) => {
      qc.setQueriesData<any>({ queryKey: notifKeys.all }, (old: any) => {
        if (!old?.items) return old;
        return {
          ...old,
          items: old.items.filter((n: AppNotification) => n.id !== id),
        };
      });
    },
  });
};

export const useClearAll = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.clearAll,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notifKeys.all });
    },
  });
};

export const useUpdatePreference = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      type,
      payload,
    }: {
      type: NotificationType;
      payload: UpdatePreferencePayload;
    }) => notificationApi.updatePreference(type, payload),
    onSuccess: (updated) => {
      qc.setQueryData<NotificationPreference[]>(notifKeys.preferences, (old) =>
        old?.map((p) => (p.type === updated.type ? updated : p)),
      );
    },
  });
};

export const useUpdateSettings = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateSettingsPayload) =>
      notificationApi.updateSettings(payload),
    onSuccess: (updated) => {
      qc.setQueryData(notifKeys.settings, updated);
    },
  });
};

export const useRegisterDevice = () =>
  useMutation({
    mutationFn: (payload: RegisterDevicePayload) =>
      notificationApi.registerDevice(payload),
  });

export const useUnregisterDevice = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: notificationApi.unregisterDevice,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: notifKeys.devices });
    },
  });
};
