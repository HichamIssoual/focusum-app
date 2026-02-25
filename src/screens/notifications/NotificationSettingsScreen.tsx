import { useState, useEffect } from 'react';
import { ActivityIndicator, Alert, ScrollView, Switch, View } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppScreen } from '@/components/ui/AppScreen';
import { AppDivider } from '@/components/ui/AppDivider';
import { AppTimePicker } from '@/components/ui/AppTimePicker';
import { AppButton } from '@/components/ui/AppButton';
import {
  useNotificationSettings,
  useUpdateSettings,
} from '@/hooks/useNotifications';
import { useAppTheme } from '@/theme';

const REMINDER_OPTIONS = [5, 15, 30, 60, 120];

export const NotificationSettingsScreen = () => {
  const t = useAppTheme();
  const { data: settings, isLoading } = useNotificationSettings();
  const updateSettings = useUpdateSettings();

  const [globalEnabled, setGlobalEnabled] = useState(true);
  const [quietHoursEnabled, setQuietHoursEnabled] = useState(false);
  const [quietStart, setQuietStart] = useState('22:00');
  const [quietEnd, setQuietEnd] = useState('07:00');
  const [defaultReminder, setDefaultReminder] = useState(15);

  // Sync local state when settings load
  useEffect(() => {
    if (!settings) return;
    setGlobalEnabled(settings.globalEnabled);
    setQuietHoursEnabled(settings.quietHoursEnabled);
    setQuietStart(settings.quietHoursStart ?? '22:00');
    setQuietEnd(settings.quietHoursEnd ?? '07:00');
    setDefaultReminder(settings.defaultReminderMinutes ?? 15);
  }, [settings]);

  const save = () => {
    updateSettings.mutate(
      {
        globalEnabled,
        quietHoursEnabled,
        quietHoursStart: quietHoursEnabled ? quietStart : null,
        quietHoursEnd: quietHoursEnabled ? quietEnd : null,
        defaultReminderMinutes: defaultReminder,
      },
      {
        onSuccess: () => Alert.alert('Saved', 'Notification settings updated.'),
        onError: () => Alert.alert('Error', 'Failed to save settings.'),
      },
    );
  };

  const SectionLabel = ({ icon, label }: { icon: string; label: string }) => (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: t.spacing.sm,
        marginBottom: t.spacing.sm,
        marginTop: t.spacing.md,
      }}
    >
      <MaterialCommunityIcons name={icon as any} size={16} color={t.colors.accent} />
      <AppText size="small" weight="semibold" color={t.colors.accent}>
        {label.toUpperCase()}
      </AppText>
    </View>
  );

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
      <View style={{ padding: t.spacing.md, gap: t.spacing.sm }}>
        {/* Global toggle */}
        <SectionLabel icon="bell-cog-outline" label="General" />
        <AppCard>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: t.spacing.xs,
            }}
          >
            <View style={{ flex: 1 }}>
              <AppText weight="medium">Enable notifications</AppText>
              <AppText size="small" muted>
                Master switch for all notification channels
              </AppText>
            </View>
            <Switch
              value={globalEnabled}
              onValueChange={setGlobalEnabled}
              trackColor={{ false: t.colors.surfaceAlt, true: t.colors.accent + 'aa' }}
              thumbColor={globalEnabled ? t.colors.accent : t.colors.textSubtle}
            />
          </View>
        </AppCard>

        {/* Quiet Hours */}
        <SectionLabel icon="moon-waning-crescent" label="Quiet Hours" />
        <AppCard>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: t.spacing.xs,
            }}
          >
            <View style={{ flex: 1 }}>
              <AppText weight="medium">Quiet hours</AppText>
              <AppText size="small" muted>
                Suppress push notifications during these hours
              </AppText>
            </View>
            <Switch
              value={quietHoursEnabled}
              onValueChange={setQuietHoursEnabled}
              trackColor={{ false: t.colors.surfaceAlt, true: t.colors.accent + 'aa' }}
              thumbColor={quietHoursEnabled ? t.colors.accent : t.colors.textSubtle}
            />
          </View>

          {quietHoursEnabled && (
            <>
              <AppDivider />
              <View
                style={{
                  flexDirection: 'row',
                  gap: t.spacing.md,
                  paddingTop: t.spacing.sm,
                }}
              >
                <View style={{ flex: 1 }}>
                  <AppTimePicker
                    label="From"
                    value={quietStart}
                    onChange={setQuietStart}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <AppTimePicker
                    label="Until"
                    value={quietEnd}
                    onChange={setQuietEnd}
                  />
                </View>
              </View>
            </>
          )}
        </AppCard>

        {/* Default Reminder */}
        <SectionLabel icon="clock-outline" label="Default Reminder" />
        <AppCard>
          <AppText weight="medium" style={{ marginBottom: t.spacing.sm }}>
            Remind before due
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing.xs }}>
            {REMINDER_OPTIONS.map((mins) => {
              const active = defaultReminder === mins;
              return (
                <View
                  key={mins}
                  style={{
                    paddingHorizontal: t.spacing.md,
                    paddingVertical: t.spacing.xs,
                    borderRadius: t.radius.pill,
                    backgroundColor: active ? t.colors.accent : t.colors.surfaceAlt,
                    borderWidth: 1,
                    borderColor: active ? t.colors.accent : t.colors.border,
                  }}
                >
                  <AppText
                    size="small"
                    weight={active ? 'semibold' : 'regular'}
                    color={active ? '#fff' : t.colors.text}
                    onPress={() => setDefaultReminder(mins)}
                  >
                    {mins < 60 ? `${mins}m` : `${mins / 60}h`}
                  </AppText>
                </View>
              );
            })}
          </View>
          <AppText size="micro" muted style={{ marginTop: t.spacing.xs }}>
            Send a push reminder this many minutes before a task is due.
          </AppText>
        </AppCard>

        {/* Save */}
        <View style={{ marginTop: t.spacing.md }}>
          <AppButton
            label="Save settings"
            onPress={save}
            loading={updateSettings.isPending}
          />
        </View>
      </View>
    </AppScreen>
  );
};
