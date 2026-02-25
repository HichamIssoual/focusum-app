import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { userApi } from '@/api/endpoints/user';
import { getErrorMessage } from '@/utils/error';
import { SettingsStackParamList } from '@/navigation/MainTabs';
import { theme } from '@/theme';

export const ChangePasswordScreen = ({
  navigation
}: NativeStackScreenProps<SettingsStackParamList, 'ChangePassword'>) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const onSubmit = async () => {
    if (!currentPassword) {
      Alert.alert('Validation', 'Please enter your current password');
      return;
    }
    if (!newPassword) {
      Alert.alert('Validation', 'Please enter a new password');
      return;
    }
    if (newPassword.length < 12) {
      Alert.alert('Validation', 'New password must be at least 12 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Validation', 'Passwords do not match');
      return;
    }
    if (newPassword === currentPassword) {
      Alert.alert('Validation', 'New password must differ from current password');
      return;
    }

    setLoading(true);
    try {
      await userApi.changePassword({ currentPassword, newPassword });
      Alert.alert('Password changed', 'Your password has been updated successfully.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Change failed', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={styles.container}>
        <AppText size="subheading" weight="bold" style={styles.title}>
          Change password
        </AppText>
        <AppText muted style={styles.note}>
          Minimum 12 characters required.
        </AppText>
        <TextField
          label="Current password"
          value={currentPassword}
          onChangeText={setCurrentPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        <View style={styles.gap} />
        <TextField
          label="New password (min 12 characters)"
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        <View style={styles.gap} />
        <TextField
          label="Confirm new password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          autoCapitalize="none"
        />
        <View style={styles.actions}>
          <PrimaryButton title="Update password" onPress={onSubmit} loading={loading} />
          <PrimaryButton
            title="Cancel"
            variant="secondary"
            onPress={() => navigation.goBack()}
            disabled={loading}
          />
        </View>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: theme.spacing.md },
  title: { marginBottom: theme.spacing.sm },
  note: { marginBottom: theme.spacing.lg },
  gap: { height: theme.spacing.md },
  actions: { marginTop: theme.spacing.xl, gap: theme.spacing.sm }
});
