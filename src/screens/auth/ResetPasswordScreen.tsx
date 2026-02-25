import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { authApi } from '@/api/endpoints/auth';
import { getErrorMessage } from '@/utils/error';
import { AuthStackParamList } from '@/navigation/AuthNavigator';
import { theme } from '@/theme';

export const ResetPasswordScreen = ({ navigation }: NativeStackScreenProps<AuthStackParamList, 'ResetPassword'>) => {
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!token.trim()) {
      Alert.alert('Validation', 'Please enter the reset token from your email');
      return;
    }

    if (!newPassword) {
      Alert.alert('Validation', 'Please enter a new password');
      return;
    }

    if (newPassword.length < 12) {
      Alert.alert('Validation', 'Password must be at least 12 characters long');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Validation', 'Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const message = await authApi.resetPassword({ token: token.trim(), newPassword });
      Alert.alert('Password reset successful', message, [
        {
          text: 'Login now',
          onPress: () => navigation.navigate('Login')
        }
      ]);
    } catch (error) {
      Alert.alert('Reset failed', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={styles.container}>
        <AppText size="heading" weight="bold">
          Reset password
        </AppText>
        <AppText muted style={styles.description}>
          Enter the reset token from your email and choose a new password (minimum 12 characters).
        </AppText>
        <TextField
          label="Reset token"
          value={token}
          onChangeText={setToken}
          autoCapitalize="none"
          placeholder="Token from email"
        />
        <TextField
          label="New password"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        <TextField
          label="Confirm password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        <PrimaryButton title="Reset password" onPress={onSubmit} loading={loading} />
        <PrimaryButton
          title="Back to login"
          variant="secondary"
          onPress={() => navigation.navigate('Login')}
          disabled={loading}
        />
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
  description: {
    marginBottom: theme.spacing.sm
  }
});
