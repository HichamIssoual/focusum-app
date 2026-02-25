import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { Provider as PaperProvider } from 'react-native-paper';

import { AuthProvider } from './AuthProvider';
import { ThemeProvider, useAppTheme } from './ThemeProvider';
import { SocketProvider } from './SocketProvider';
import { NotificationProvider } from './NotificationProvider';
import { RootNavigator } from '@/navigation';
import { buildPaperTheme } from '@/theme';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      refetchOnWindowFocus: false,
    },
  },
});

/** Inner shell – can call useAppTheme() because ThemeProvider is already mounted */
const AppShell = () => {
  const { colors, isDark } = useAppTheme();

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    dark: isDark,
    colors: {
      ...(isDark ? DarkTheme : DefaultTheme).colors,
      background: colors.background,
      primary: colors.accent,
      text: colors.text,
      card: colors.surface,
      border: colors.border,
      notification: colors.accent,
    },
  };

  const pTheme = useMemo(
    () => buildPaperTheme(colors, isDark),
    [colors, isDark],
  );

  return (
    <PaperProvider theme={pTheme}>
      <AuthProvider>
        <SocketProvider>
          <NavigationContainer theme={navTheme}>
            <NotificationProvider>
              <RootNavigator />
            </NotificationProvider>
          </NavigationContainer>
        </SocketProvider>
      </AuthProvider>
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </PaperProvider>
  );
};

export const AppProviders = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  </QueryClientProvider>
);
