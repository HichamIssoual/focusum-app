import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { AppText } from '@/components/AppText';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage, isReactivationRequired } from '@/utils/error';
import { AuthStackParamList } from '@/navigation/AuthNavigator';
import { theme } from '@/theme';

export const LoginScreen = ({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Login'>) => {
  const { login } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!identifier.trim()) {
      Alert.alert('Validation', 'Please enter your email or username');
      return;
    }

    if (!password) {
      Alert.alert('Validation', 'Please enter your password');
      return;
    }

    setLoading(true);
    try {
      await login({ identifier: identifier.trim(), password });
    } catch (error) {
      if (isReactivationRequired(error)) {
        Alert.alert(
          'Account deactivated',
          'Your account was deactivated. Would you like to reactivate it?',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Reactivate',
              onPress: () => navigation.navigate('ReactivateAccount', { email: identifier.trim() })
            }
          ]
        );
      } else {
        Alert.alert('Login failed', getErrorMessage(error));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.form}
      >
        <AppText size="heading" weight="bold" style={styles.title}>
          Welcome back
        </AppText>
        <AppText muted style={styles.subtitle}>
          Track habits, plan tasks, and stay focused.
        </AppText>
        <View style={styles.spacing} />
        <TextField
          label="Email or username"
          autoCapitalize="none"
          autoComplete="email"
          value={identifier}
          onChangeText={setIdentifier}
          keyboardType="email-address"
        />
        <View style={styles.gap} />
        <TextField
          label="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        <View style={styles.actions}>
          <PrimaryButton title="Sign in" onPress={onSubmit} loading={loading} />
          <PrimaryButton
            title="Forgot password"
            variant="secondary"
            onPress={() => navigation.navigate('ForgotPassword')}
          />
        </View>
        <View style={styles.footer}>
          <AppText muted>Need an account?</AppText>
          <PrimaryButton
            title="Create account"
            variant="secondary"
            onPress={() => navigation.navigate('Register')}
          />
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  form: {
    flex: 1,
    justifyContent: 'center'
  },
  title: {
    marginBottom: theme.spacing.sm
  },
  subtitle: {
    marginBottom: theme.spacing.lg
  },
  spacing: {
    height: theme.spacing.sm
  },
  gap: {
    height: theme.spacing.md
  },
  actions: {
    marginTop: theme.spacing.lg,
    gap: theme.spacing.sm
  },
  footer: {
    marginTop: theme.spacing.lg,
    gap: theme.spacing.sm
  }
});
