import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FullScreenLoader } from '@/components/FullScreenLoader';
import { useAuth } from '@/hooks/useAuth';
import { useAppTheme } from '@/theme';
import { NotificationsScreen } from '@/screens/notifications/NotificationsScreen';
import { NotificationPreferencesScreen } from '@/screens/notifications/NotificationPreferencesScreen';
import { NotificationSettingsScreen } from '@/screens/notifications/NotificationSettingsScreen';

import { AuthNavigator } from './AuthNavigator';
import { MainTabs } from './MainTabs';
import { VerificationNavigator } from './VerificationNavigator';

export type RootStackParamList = {
  Main: undefined;
  Notifications: undefined;
  NotificationPreferences: undefined;
  NotificationSettings: undefined;
};

const Root = createNativeStackNavigator<RootStackParamList>();

const AuthenticatedRoot = () => {
  const { colors } = useAppTheme();
  return (
    <Root.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
      }}
    >
      <Root.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
      <Root.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{ title: 'Notifications', presentation: 'modal' }}
      />
      <Root.Screen
        name="NotificationPreferences"
        component={NotificationPreferencesScreen}
        options={{ title: 'Notification Preferences', presentation: 'modal' }}
      />
      <Root.Screen
        name="NotificationSettings"
        component={NotificationSettingsScreen}
        options={{ title: 'Notification Settings', presentation: 'modal' }}
      />
    </Root.Navigator>
  );
};

export const RootNavigator = () => {
  const { status } = useAuth();

  if (status === 'loading') {
    return <FullScreenLoader />;
  }

  if (status === 'pendingVerification') {
    return <VerificationNavigator />;
  }

  if (status === 'authenticated') {
    return <AuthenticatedRoot />;
  }

  return <AuthNavigator />;
};
