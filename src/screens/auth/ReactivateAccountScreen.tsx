import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { authApi } from '@/api/endpoints/auth';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/utils/error';
import { AuthStackParamList } from '@/navigation/AuthNavigator';
import { theme } from '@/theme';

export const ReactivateAccountScreen = ({
  navigation,
  route
}: NativeStackScreenProps<AuthStackParamList, 'ReactivateAccount'>) => {
  const { setSession } = useAuth();
  const [email, setEmail] = useState(route.params?.email || '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email.trim()) {
      Alert.alert('Validation', 'Please enter your email address');
      return;
    }

    if (!password) {
      Alert.alert('Validation', 'Please enter your password');
      return;
    }

    setLoading(true);
    try {
      const response = await authApi.reactivate({ email: email.trim(), password });
      await setSession(response);
      Alert.alert('Welcome back!', 'Your account has been reactivated.');
    } catch (error) {
      Alert.alert('Reactivation failed', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={styles.container}>
        <AppText size="heading" weight="bold">
          Reactivate account
        </AppText>
        <AppText muted style={styles.description}>
          Your account was deactivated. Enter your credentials to restore access.
        </AppText>
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoComplete="email"
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        <PrimaryButton title="Reactivate account" onPress={onSubmit} loading={loading} />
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
