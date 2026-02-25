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

export const ForgotPasswordScreen = ({ navigation }: NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!email.trim()) {
      Alert.alert('Validation', 'Please enter your email address');
      return;
    }

    setLoading(true);
    try {
      const message = await authApi.requestPasswordReset({ email: email.trim() });
      Alert.alert('Check your email', message, [
        {
          text: 'Enter reset token',
          onPress: () => navigation.navigate('ResetPassword')
        }
      ]);
    } catch (error) {
      Alert.alert('Could not send email', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={styles.container}>
        <AppText size="heading" weight="bold">
          Forgot password
        </AppText>
        <AppText muted style={styles.description}>
          Enter your email and we will send reset instructions if an account exists.
        </AppText>
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoComplete="email"
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <PrimaryButton title="Send instructions" onPress={onSubmit} loading={loading} />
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
