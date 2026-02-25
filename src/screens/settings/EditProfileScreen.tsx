import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/AppText';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { TextField } from '@/components/TextField';
import { userApi } from '@/api/endpoints/user';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/utils/error';
import { SettingsStackParamList } from '@/navigation/MainTabs';
import { theme } from '@/theme';

export const EditProfileScreen = ({
  navigation
}: NativeStackScreenProps<SettingsStackParamList, 'EditProfile'>) => {
  const { user, setSession, token, refreshToken } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setFullName(user?.fullName ?? '');
    setUsername(user?.username ?? '');
  }, [user]);

  const onSave = async () => {
    const payload: { fullName?: string; username?: string } = {};

    const trimmedName = fullName.trim();
    const trimmedUsername = username.trim();

    if (trimmedName && trimmedName !== user?.fullName) {
      payload.fullName = trimmedName;
    }

    if (trimmedUsername && trimmedUsername !== user?.username) {
      payload.username = trimmedUsername;
    }

    if (Object.keys(payload).length === 0) {
      Alert.alert('No changes', 'Nothing to update');
      return;
    }

    setLoading(true);
    try {
      const updatedUser = await userApi.updateProfile(payload);
      if (token && refreshToken) {
        await setSession({ user: updatedUser, token, refreshToken });
      }
      Alert.alert('Profile updated', 'Your profile has been saved.', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Update failed', getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <View style={styles.container}>
        <AppText size="subheading" weight="bold" style={styles.title}>
          Edit profile
        </AppText>
        <AppText muted style={styles.note}>
          Email address cannot be changed.
        </AppText>
        <TextField
          label="Full name"
          value={fullName}
          onChangeText={setFullName}
          autoCapitalize="words"
        />
        <View style={styles.gap} />
        <TextField
          label="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <View style={styles.actions}>
          <PrimaryButton title="Save changes" onPress={onSave} loading={loading} />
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
