import { useEffect, useRef } from 'react';
import {
  Animated,
  Modal,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppText } from './AppText';
import { useAppTheme } from '@/theme';
import type { AppNotification, NotificationType } from '@/types';

// ─── Type → icon / colour mapping ───────────────────────────────────────────
const TYPE_ICON: Record<NotificationType, string> = {
  TASK_DUE_REMINDER: 'clock-alert-outline',
  TASK_OVERDUE: 'clock-remove-outline',
  HABIT_REMINDER: 'repeat',
  HABIT_STREAK_MILESTONE: 'fire',
  POMODORO_COMPLETE: 'timer-check-outline',
  SYSTEM_ANNOUNCEMENT: 'bullhorn-outline',
  DAILY_SUMMARY: 'chart-bar',
};

const TYPE_COLOR_KEY: Record<NotificationType, 'warning' | 'danger' | 'success' | 'accent' | 'info' | 'textMuted'> = {
  TASK_DUE_REMINDER: 'warning',
  TASK_OVERDUE: 'danger',
  HABIT_REMINDER: 'success',
  HABIT_STREAK_MILESTONE: 'success',
  POMODORO_COMPLETE: 'accent',
  SYSTEM_ANNOUNCEMENT: 'info',
  DAILY_SUMMARY: 'textMuted',
};

interface Props {
  notification: AppNotification | null;
  visible: boolean;
  onDismiss: () => void;
  onPress: () => void;
}

export const NotificationToast = ({ notification, visible, onDismiss, onPress }: Props) => {
  const t = useAppTheme();
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(-120)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: insets.top + 8,
        useNativeDriver: false,
        tension: 80,
        friction: 8,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: -120,
        duration: 250,
        useNativeDriver: false,
      }).start();
    }
  }, [visible, insets.top]);

  if (!notification) return null;

  const iconName = TYPE_ICON[notification.type] ?? 'bell-outline';
  const colorKey = TYPE_COLOR_KEY[notification.type] ?? 'textMuted';
  const iconColor = (t.colors as any)[colorKey] ?? t.colors.accent;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onDismiss}
    >
      <Animated.View
        style={[
          styles.container,
          {
            top: slideAnim,
            left: 16,
            right: 16,
            backgroundColor: t.colors.surface,
            borderRadius: t.radius.lg,
            borderWidth: 1,
            borderColor: t.colors.border,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 8,
            elevation: 10,
          },
        ]}
      >
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.85}
          style={[styles.inner, { gap: t.spacing.sm, padding: t.spacing.md }]}
        >
          {/* Icon */}
          <View
            style={[
              styles.iconWrap,
              {
                backgroundColor: iconColor + '22',
                borderRadius: t.radius.sm,
                width: 40,
                height: 40,
              },
            ]}
          >
            <MaterialCommunityIcons name={iconName as any} size={22} color={iconColor} />
          </View>

          {/* Text */}
          <View style={styles.textWrap}>
            <AppText weight="semibold" numberOfLines={1}>
              {notification.title}
            </AppText>
            <AppText size="small" muted numberOfLines={1}>
              {notification.body}
            </AppText>
          </View>

          {/* Close */}
          <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <MaterialCommunityIcons name="close" size={18} color={t.colors.textSubtle} />
          </TouchableOpacity>
        </TouchableOpacity>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    zIndex: 9999,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: { flex: 1 },
});
