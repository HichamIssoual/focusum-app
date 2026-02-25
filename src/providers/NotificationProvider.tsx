import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import * as SecureStore from 'expo-secure-store';

// Remote push notifications were removed from Expo Go in SDK 53.
// Detect Expo Go so we can skip FCM/APNs registration gracefully.
const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
import { useQueryClient } from '@tanstack/react-query';
import { useNavigation } from '@react-navigation/native';

import { useSocket } from './SocketProvider';
import { useAuth } from '@/hooks/useAuth';
import { notifKeys } from '@/hooks/useNotifications';
import { notificationApi } from '@/api/endpoints/notifications';
import { NotificationToast } from '@/components/ui/NotificationToast';
import type { AppNotification } from '@/types';

const DEVICE_TOKEN_KEY = '@focusum/device-token-id';

// Configure how notifications appear when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: false, // We show our own toast
    shouldShowBanner: false,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

// ─── Context ─────────────────────────────────────────────────────────────────
interface NotificationContextValue {
  showToast: (notification: AppNotification) => void;
}
const NotificationContext = createContext<NotificationContextValue>({
  showToast: () => {},
});
export const useNotificationToast = () => useContext(NotificationContext);

// ─── Provider ─────────────────────────────────────────────────────────────────
export const NotificationProvider = ({ children }: PropsWithChildren) => {
  const socket = useSocket();
  const { status } = useAuth();
  const qc = useQueryClient();
  const navigation = useNavigation<any>();

  const [toastNotif, setToastNotif] = useState<AppNotification | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ─── Toast helpers ───────────────────────────────────────────────────────
  const showToast = useCallback((notification: AppNotification) => {
    setToastNotif(notification);
    setToastVisible(true);
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    dismissTimer.current = setTimeout(() => setToastVisible(false), 4000);
  }, []);

  const dismissToast = useCallback(() => {
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    setToastVisible(false);
  }, []);

  const handleToastPress = useCallback(() => {
    dismissToast();
    navigation.navigate('Notifications');
  }, [dismissToast, navigation]);

  // ─── Socket event listeners ──────────────────────────────────────────────
  useEffect(() => {
    if (!socket) return;

    const onNew = (notification: AppNotification) => {
      // Prepend to all list query caches
      qc.setQueriesData<any>({ queryKey: ['notifications', 'list'] }, (old: any) => {
        if (!old) return old;
        return { ...old, items: [notification, ...(old.items ?? [])] };
      });
      // Increment unread count
      qc.setQueryData<{ count: number }>(notifKeys.unreadCount, (old) => ({
        count: (old?.count ?? 0) + 1,
      }));
      // Show in-app toast
      showToast(notification);
    };

    const onUnreadCount = ({ count }: { count: number }) => {
      qc.setQueryData(notifKeys.unreadCount, { count });
    };

    const onReadSync = ({ notificationId }: { notificationId: string }) => {
      qc.setQueriesData<any>({ queryKey: ['notifications', 'list'] }, (old: any) => {
        if (!old?.items) return old;
        return {
          ...old,
          items: old.items.map((n: AppNotification) =>
            n.id === notificationId ? { ...n, isRead: true } : n,
          ),
        };
      });
    };

    socket.on('notification:new', onNew);
    socket.on('notification:unread-count', onUnreadCount);
    socket.on('notification:read-sync', onReadSync);

    return () => {
      socket.off('notification:new', onNew);
      socket.off('notification:unread-count', onUnreadCount);
      socket.off('notification:read-sync', onReadSync);
    };
  }, [socket, qc, showToast]);

  // ─── Push notification registration ─────────────────────────────────────
  // Remote push notifications are not supported in Expo Go (SDK 53+).
  // Skip the entire registration path when running inside Expo Go to avoid
  // the "removed from Expo Go" ERROR and WARN that the library emits.
  useEffect(() => {
    if (status !== 'authenticated') return;
    if (isExpoGo) return; // Push tokens unavailable in Expo Go — use a dev build

    const register = async () => {
      // Only register on a physical device
      if (!Device.isDevice) return;

      // Request permissions
      const { status: permStatus } = await Notifications.requestPermissionsAsync();
      if (permStatus !== 'granted') return;

      // Android notification channel setup
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'Focusum',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#6C63FF',
        });
      }

      try {
        // Get the native device push token (FCM on Android, APNs on iOS)
        const tokenData = await Notifications.getDevicePushTokenAsync();
        const rawToken = tokenData.data as string;
        const platform = Platform.OS === 'ios' ? 'IOS' : 'ANDROID';

        // Avoid re-registering the same token
        const storedId = await SecureStore.getItemAsync(DEVICE_TOKEN_KEY);
        const devices = await notificationApi.getDevices();
        const alreadyRegistered = devices.some((d) => d.token === rawToken && d.isActive);
        if (storedId && alreadyRegistered) return;

        const device = await notificationApi.registerDevice({
          token: rawToken,
          platform,
          deviceName: Device.deviceName ?? undefined,
        });
        await SecureStore.setItemAsync(DEVICE_TOKEN_KEY, device.id);
      } catch {
        // Silently fail — push is non-critical
      }
    };

    register();
  }, [status]);

  // ─── Handle push taps (app opened via push) ──────────────────────────────
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener(() => {
      navigation.navigate('Notifications');
    });
    return () => sub.remove();
  }, [navigation]);

  return (
    <NotificationContext.Provider value={{ showToast }}>
      {children}
      <NotificationToast
        notification={toastNotif}
        visible={toastVisible}
        onDismiss={dismissToast}
        onPress={handleToastPress}
      />
    </NotificationContext.Provider>
  );
};
