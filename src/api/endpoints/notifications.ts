import { api } from '@/api/client';
import type {
  NotificationListParams,
  RegisterDevicePayload,
  UpdatePreferencePayload,
  UpdateSettingsPayload,
} from '@/api/types';
import type {
  AppNotification,
  DeviceToken,
  NotificationPreference,
  NotificationSettings,
  NotificationType,
  PaginatedResult,
} from '@/types';

export const notificationApi = {
  list: async (params?: NotificationListParams): Promise<PaginatedResult<AppNotification>> => {
    const { data } = await api.get('/notifications', { params });
    return data.data;
  },

  getUnreadCount: async (): Promise<{ count: number }> => {
    const { data } = await api.get('/notifications/unread-count');
    return data.data;
  },

  markAsRead: async (id: string): Promise<AppNotification> => {
    const { data } = await api.patch(`/notifications/${id}/read`);
    return data.data;
  },

  markAllAsRead: async (type?: NotificationType): Promise<{ updated: number }> => {
    const { data } = await api.post('/notifications/mark-all-read', type ? { type } : {});
    return data.data;
  },

  deleteOne: async (id: string): Promise<void> => {
    await api.delete(`/notifications/${id}`);
  },

  clearAll: async (): Promise<void> => {
    await api.delete('/notifications');
  },

  getPreferences: async (): Promise<NotificationPreference[]> => {
    const { data } = await api.get('/notifications/preferences');
    return data.data;
  },

  updatePreference: async (
    type: NotificationType,
    payload: UpdatePreferencePayload,
  ): Promise<NotificationPreference> => {
    const { data } = await api.put(`/notifications/preferences/${type}`, payload);
    return data.data;
  },

  getSettings: async (): Promise<NotificationSettings> => {
    const { data } = await api.get('/notifications/settings');
    return data.data;
  },

  updateSettings: async (payload: UpdateSettingsPayload): Promise<NotificationSettings> => {
    const { data } = await api.put('/notifications/settings', payload);
    return data.data;
  },

  getDevices: async (): Promise<DeviceToken[]> => {
    const { data } = await api.get('/notifications/devices');
    return data.data;
  },

  registerDevice: async (payload: RegisterDevicePayload): Promise<DeviceToken> => {
    const { data } = await api.post('/notifications/devices', payload);
    return data.data;
  },

  unregisterDevice: async (id: string): Promise<void> => {
    await api.delete(`/notifications/devices/${id}`);
  },
};
