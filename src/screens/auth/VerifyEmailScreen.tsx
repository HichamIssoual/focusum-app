import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { authApi } from '@/api/endpoints/auth';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/utils/error';
import { theme } from '@/theme';

export const VerifyEmailScreen = () => {
  const { user, completeVerification, logout } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const onSubmit = async () => {
    if (!code.trim()) {
      Alert.alert('Validation', 'Please enter the verification code');
      return;
    }

    setLoading(true);
    try {
      const updatedUser = await authApi.verifyEmail(code.trim());
      await completeVerification(updatedUser);
      Alert.alert('Success', 'Email verified! Welcome to Focusum.');
    } catch (error) {
      Alert.alert('Verification failed', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    setResending(true);
    try {
      const message = await authApi.requestEmailVerification();
      Alert.alert('Code sent', message);
    } catch (error) {
      Alert.alert('Could not resend', getErrorMessage(error));
    } finally {
      setResending(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'You need to verify your email to access the app. Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout }
      ]
    );
  };

  return (
    <Screen>
      <View style={styles.container}>
        <AppText size="heading" weight="bold">
          Verify your email
        </AppText>
        <AppText muted>
          Enter the 6-digit code sent to {user?.email}. Check your spam folder if you don't see it.
        </AppText>
        <TextField
          label="Verification code"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={6}
          placeholder="000000"
          autoCapitalize="none"
        />
        <PrimaryButton title="Verify email" onPress={onSubmit} loading={loading} disabled={loading || resending} />
        <PrimaryButton title="Resend code" variant="secondary" onPress={resend} loading={resending} disabled={loading || resending} />
        <View style={styles.logoutContainer}>
          <PrimaryButton title="Logout" variant="secondary" onPress={handleLogout} disabled={loading || resending} />
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: theme.spacing.md
  },
  logoutContainer: {
    marginTop: theme.spacing.lg
  }
});
