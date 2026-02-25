import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { AppText } from '@/components/AppText';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/utils/error';
import { AuthStackParamList } from '@/navigation/AuthNavigator';
import { theme } from '@/theme';

export const RegisterScreen = ({ navigation }: NativeStackScreenProps<AuthStackParamList, 'Register'>) => {
  const { register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!fullName.trim()) {
      Alert.alert('Validation', 'Please enter your full name');
      return;
    }

    if (!email.trim()) {
      Alert.alert('Validation', 'Please enter your email address');
      return;
    }

    if (!username.trim()) {
      Alert.alert('Validation', 'Please enter a username');
      return;
    }

    if (!password) {
      Alert.alert('Validation', 'Please enter a password');
      return;
    }

    if (password.length < 12) {
      Alert.alert('Validation', 'Password must be at least 12 characters long');
      return;
    }

    setLoading(true);
    try {
      await register({ 
        fullName: fullName.trim(), 
        email: email.trim(), 
        username: username.trim(), 
        password 
      });
    } catch (error) {
      Alert.alert('Registration failed', getErrorMessage(error));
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
          Create account
        </AppText>
        <AppText muted style={styles.subtitle}>
          Join Focusum to track habits and boost productivity
        </AppText>
        <TextField label="Full name" value={fullName} onChangeText={setFullName} />
        <View style={styles.gap} />
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <View style={styles.gap} />
        <TextField
          label="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
        <View style={styles.gap} />
        <TextField
          label="Password (min 12 characters)"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <View style={styles.actions}>
          <PrimaryButton title="Sign up" onPress={onSubmit} loading={loading} />
          <PrimaryButton
            title="Have an account?"
            variant="secondary"
            onPress={() => navigation.navigate('Login')}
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
  gap: {
    height: theme.spacing.md
  },
  actions: {
    marginTop: theme.spacing.xl,
    gap: theme.spacing.sm
  }
});
