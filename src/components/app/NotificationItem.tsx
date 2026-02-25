import { TouchableOpacity, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { AppText } from '@/components/ui/AppText';
import { useAppTheme } from '@/theme';
import type { AppNotification, NotificationType } from '@/types';

const TYPE_ICON: Record<NotificationType, string> = {
  TASK_DUE_REMINDER: 'clock-alert-outline',
  TASK_OVERDUE: 'clock-remove-outline',
  HABIT_REMINDER: 'repeat',
  HABIT_STREAK_MILESTONE: 'fire',
  POMODORO_COMPLETE: 'timer-check-outline',
  SYSTEM_ANNOUNCEMENT: 'bullhorn-outline',
  DAILY_SUMMARY: 'chart-bar',
};

const TYPE_COLOR_KEY: Record<
  NotificationType,
  'warning' | 'danger' | 'success' | 'accent' | 'info' | 'textMuted'
> = {
  TASK_DUE_REMINDER: 'warning',
  TASK_OVERDUE: 'danger',
  HABIT_REMINDER: 'success',
  HABIT_STREAK_MILESTONE: 'success',
  POMODORO_COMPLETE: 'accent',
  SYSTEM_ANNOUNCEMENT: 'info',
  DAILY_SUMMARY: 'textMuted',
};

const TYPE_LABEL: Record<NotificationType, string> = {
  TASK_DUE_REMINDER: 'Due Reminder',
  TASK_OVERDUE: 'Overdue',
  HABIT_REMINDER: 'Habit',
  HABIT_STREAK_MILESTONE: 'Streak',
  POMODORO_COMPLETE: 'Pomodoro',
  SYSTEM_ANNOUNCEMENT: 'Announcement',
  DAILY_SUMMARY: 'Daily Summary',
};

export { TYPE_ICON, TYPE_COLOR_KEY, TYPE_LABEL };

interface Props {
  notification: AppNotification;
  onPress: () => void;
}

export const NotificationItem = ({ notification, onPress }: Props) => {
  const t = useAppTheme();
  const iconName = TYPE_ICON[notification.type] ?? 'bell-outline';
  const colorKey = TYPE_COLOR_KEY[notification.type] ?? 'textMuted';
  const iconColor = (t.colors as any)[colorKey] ?? t.colors.textMuted;

  const timeAgo = (() => {
    try {
      return formatDistanceToNow(parseISO(notification.createdAt), { addSuffix: true });
    } catch {
      return '';
    }
  })();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'flex-start',
          paddingVertical: t.spacing.md,
          paddingHorizontal: t.spacing.md,
          gap: t.spacing.sm,
          backgroundColor: notification.isRead
            ? 'transparent'
            : t.colors.accent + '08',
        },
      ]}
    >
      {/* Unread dot */}
      <View style={{ paddingTop: 4, width: 8 }}>
        {!notification.isRead && (
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: t.colors.accent,
            }}
          />
        )}
      </View>

      {/* Icon */}
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: t.radius.sm,
          backgroundColor: iconColor + '20',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <MaterialCommunityIcons name={iconName as any} size={20} color={iconColor} />
      </View>

      {/* Content */}
      <View style={{ flex: 1, gap: 2 }}>
        <AppText
          weight={notification.isRead ? 'regular' : 'semibold'}
          numberOfLines={1}
        >
          {notification.title}
        </AppText>
        <AppText size="small" muted numberOfLines={2}>
          {notification.body}
        </AppText>
        <AppText size="micro" color={t.colors.textSubtle} style={{ marginTop: 2 }}>
          {timeAgo}
        </AppText>
      </View>
    </TouchableOpacity>
  );
};
