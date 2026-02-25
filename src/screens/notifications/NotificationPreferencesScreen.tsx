import { ActivityIndicator, ScrollView, Switch, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppDivider } from '@/components/ui/AppDivider';
import {
  useNotificationPreferences,
  useUpdatePreference,
} from '@/hooks/useNotifications';
import { TYPE_ICON, TYPE_COLOR_KEY, TYPE_LABEL } from '@/components/app/NotificationItem';
import { useAppTheme } from '@/theme';
import type { NotificationType } from '@/types';

const ORDERED_TYPES: NotificationType[] = [
  'TASK_DUE_REMINDER',
  'TASK_OVERDUE',
  'HABIT_REMINDER',
  'HABIT_STREAK_MILESTONE',
  'POMODORO_COMPLETE',
  'DAILY_SUMMARY',
  'SYSTEM_ANNOUNCEMENT',
];

const TYPE_DESCRIPTION: Record<NotificationType, string> = {
  TASK_DUE_REMINDER: 'Remind you before a task is due',
  TASK_OVERDUE: 'Alert when a task passes its due date',
  HABIT_REMINDER: 'Daily reminders to complete habits',
  HABIT_STREAK_MILESTONE: 'Celebrate streak milestones',
  POMODORO_COMPLETE: 'Notify when a Pomodoro session ends',
  DAILY_SUMMARY: 'Morning digest of your day',
  SYSTEM_ANNOUNCEMENT: 'Important announcements from the team',
};

export const NotificationPreferencesScreen = () => {
  const t = useAppTheme();
  const { data: prefs, isLoading } = useNotificationPreferences();
  const updatePref = useUpdatePreference();

  const prefMap: Record<string, any> =
    prefs?.reduce((acc, p) => ({ ...acc, [p.type]: p }), {}) ?? {};

  if (isLoading) {
    return (
      <AppScreen>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={t.colors.accent} />
        </View>
      </AppScreen>
    );
  }

  return (
    <AppScreen scroll>
      <View style={{ padding: t.spacing.md, gap: t.spacing.md }}>
        <AppText muted size="small">
          Choose how you'd like to be notified for each category.
        </AppText>

        {ORDERED_TYPES.map((type, idx) => {
          const pref = prefMap[type];
          const iconName = TYPE_ICON[type];
          const colorKey = TYPE_COLOR_KEY[type];
          const iconColor = (t.colors as any)[colorKey] ?? t.colors.textMuted;

          return (
            <AppCard key={type}>
              {/* Type header */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: t.spacing.sm,
                  paddingBottom: t.spacing.sm,
                }}
              >
                <View
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: t.radius.sm,
                    backgroundColor: iconColor + '22',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MaterialCommunityIcons
                    name={iconName as any}
                    size={20}
                    color={iconColor}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText weight="semibold">{TYPE_LABEL[type]}</AppText>
                  <AppText size="small" muted>
                    {TYPE_DESCRIPTION[type]}
                  </AppText>
                </View>
              </View>

              <AppDivider />

              {/* Toggle rows */}
              {[
                { key: 'inAppEnabled', label: 'In-App', icon: 'bell-outline' },
                { key: 'pushEnabled', label: 'Push', icon: 'cellphone' },
                { key: 'emailEnabled', label: 'Email', icon: 'email-outline' },
              ].map((channel, cIdx) => (
                <View key={channel.key}>
                  {cIdx > 0 && <AppDivider />}
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingVertical: t.spacing.sm,
                      gap: t.spacing.sm,
                    }}
                  >
                    <MaterialCommunityIcons
                      name={channel.icon as any}
                      size={18}
                      color={t.colors.textMuted}
                    />
                    <AppText style={{ flex: 1 }}>{channel.label}</AppText>
                    <Switch
                      value={pref?.[channel.key] ?? true}
                      onValueChange={(val) =>
                        updatePref.mutate({
                          type,
                          payload: { [channel.key]: val },
                        })
                      }
                      trackColor={{
                        false: t.colors.surfaceAlt,
                        true: t.colors.accent + 'aa',
                      }}
                      thumbColor={
                        pref?.[channel.key] ? t.colors.accent : t.colors.textSubtle
                      }
                    />
                  </View>
                </View>
              ))}
            </AppCard>
          );
        })}
      </View>
    </AppScreen>
  );
};
