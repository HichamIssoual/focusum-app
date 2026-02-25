import { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { AppText } from '@/components/ui/AppText';
import { AppCard } from '@/components/ui/AppCard';
import { AppDivider } from '@/components/ui/AppDivider';
import { SettingsRow } from '@/components/app/SettingsRow';
import { authApi } from '@/api/endpoints/auth';
import { userApi } from '@/api/endpoints/user';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/utils/error';
import { SettingsStackParamList } from '@/navigation/MainTabs';
import { useAppTheme, THEME_META } from '@/theme';
import type { ThemeId } from '@/theme';

type Props = NativeStackScreenProps<SettingsStackParamList, 'SettingsHome'>;

export const SettingsScreen = ({ navigation }: Props) => {
  const t = useAppTheme();
  const { user, logout, setSession, token, refreshToken } = useAuth();
  const [avatarLoading, setAvatarLoading] = useState(false);

  const pickAndUploadAvatar = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission required',
        'Please allow photo library access in settings.',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled || !result.assets?.[0]) return;

    setAvatarLoading(true);
    try {
      const updatedUser = await userApi.uploadAvatar(result.assets[0].uri);
      if (token && refreshToken) {
        await setSession({ user: updatedUser, token, refreshToken });
      }
      Alert.alert('Avatar updated', 'Your profile photo has been changed.');
    } catch (error) {
      Alert.alert('Upload failed', getErrorMessage(error));
    } finally {
      setAvatarLoading(false);
    }
  };

  const resendVerification = async () => {
    try {
      const message = await authApi.requestEmailVerification();
      Alert.alert('Verification', message);
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete account',
      'Your account will be deactivated. You can reactivate within 30 days.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await userApi.deleteAccount();
              await logout();
            } catch (error) {
              Alert.alert('Error', getErrorMessage(error));
            }
          },
        },
      ],
    );
  };

  return (
    <ScrollView
      style={[styles.root, { backgroundColor: t.colors.background }]}
      contentContainerStyle={[
        styles.content,
        { padding: t.spacing.md, paddingBottom: t.spacing.xl },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {/* Profile header */}
      <AppCard style={styles.profileCard}>
        <TouchableOpacity
          onPress={pickAndUploadAvatar}
          disabled={avatarLoading}
          style={styles.avatarWrapper}
          activeOpacity={0.8}
        >
          {user?.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatar} />
          ) : (
            <View
              style={[
                styles.avatar,
                styles.avatarPlaceholder,
                { backgroundColor: t.colors.accent },
              ]}
            >
              <AppText weight="bold" style={styles.avatarInitial} color="#fff">
                {(user?.fullName || user?.username || '?')[0].toUpperCase()}
              </AppText>
            </View>
          )}
          <AppText muted style={styles.avatarHint}>
            {avatarLoading ? 'Uploading…' : 'Tap to change photo'}
          </AppText>
        </TouchableOpacity>
        <View style={styles.profileInfo}>
          <AppText size="heading" weight="bold">
            {user?.fullName || user?.username}
          </AppText>
          <AppText muted>{user?.email}</AppText>
        </View>
      </AppCard>

      {/* Appearance section */}
      <View style={[styles.section, { marginTop: t.spacing.lg }]}>
        <AppText weight="bold" style={[styles.sectionTitle, { marginBottom: t.spacing.sm }]}>
          Appearance
        </AppText>
        <AppCard>
          {/* System toggle */}
          <TouchableOpacity
            onPress={() => t.setMode(t.mode === 'system' ? t.themeId : 'system')}
            activeOpacity={0.75}
            style={[styles.systemRow, { paddingVertical: t.spacing.sm }]}
          >
            <View style={styles.systemRowLeft}>
              <MaterialCommunityIcons
                name="theme-light-dark"
                size={20}
                color={t.mode === 'system' ? t.colors.accent : t.colors.textMuted}
              />
              <AppText
                weight="medium"
                color={t.mode === 'system' ? t.colors.accent : t.colors.text}
              >
                Follow system
              </AppText>
            </View>
            <View
              style={[
                styles.toggle,
                {
                  backgroundColor:
                    t.mode === 'system' ? t.colors.accent : t.colors.surfaceAlt,
                },
              ]}
            >
              <View
                style={[
                  styles.toggleKnob,
                  t.mode === 'system' && styles.toggleKnobActive,
                ]}
              />
            </View>
          </TouchableOpacity>

          <AppDivider />

          {/* Theme grid */}
          <AppText muted size="small" style={{ marginTop: t.spacing.sm, marginBottom: t.spacing.sm }}>
            Colour scheme
          </AppText>
          <View style={styles.themeGrid}>
            {THEME_META.map((meta) => {
              const active =
                t.mode === 'system'
                  ? meta.id === t.themeId
                  : meta.id === (t.mode as ThemeId);
              return (
                <TouchableOpacity
                  key={meta.id}
                  onPress={() => t.setMode(meta.id)}
                  activeOpacity={0.75}
                  style={[
                    styles.themeCard,
                    {
                      borderRadius: t.radius.md,
                      borderColor: active ? t.colors.accent : t.colors.border,
                      backgroundColor: active
                        ? t.colors.accent + '14'
                        : t.colors.surface,
                    },
                  ]}
                >
                  {/* Preview dots */}
                  <View style={styles.previewDots}>
                    <View
                      style={[
                        styles.dot,
                        { backgroundColor: meta.preview.bg, borderColor: t.colors.border },
                      ]}
                    />
                    <View
                      style={[styles.dot, { backgroundColor: meta.preview.accent, borderColor: 'transparent' }]}
                    />
                  </View>
                  <MaterialCommunityIcons
                    name={meta.icon as any}
                    size={16}
                    color={active ? t.colors.accent : t.colors.textMuted}
                    style={{ marginTop: 4 }}
                  />
                  <AppText
                    size="micro"
                    weight={active ? 'semibold' : 'regular'}
                    color={active ? t.colors.accent : t.colors.textMuted}
                    style={{ marginTop: 2 }}
                  >
                    {meta.label}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          </View>
        </AppCard>
      </View>

      {/* Notifications section */}
      <View style={[styles.section, { marginTop: t.spacing.lg }]}>
        <AppText weight="bold" style={[styles.sectionTitle, { marginBottom: t.spacing.sm }]}>
          Notifications
        </AppText>
        <AppCard>
          <SettingsRow
            icon="bell-cog-outline"
            label="Notification settings"
            description="Quiet hours, default reminder time"
            onPress={() => (navigation as any).navigate('NotificationSettings')}
          />
          <AppDivider />
          <SettingsRow
            icon="tune-vertical"
            label="Notification preferences"
            description="Manage per-type channels"
            onPress={() => (navigation as any).navigate('NotificationPreferences')}
          />
        </AppCard>
      </View>

      {/* Account section */}
      <View style={[styles.section, { marginTop: t.spacing.lg }]}>
        <AppText weight="bold" style={[styles.sectionTitle, { marginBottom: t.spacing.sm }]}>
          Account
        </AppText>
        <AppCard>
          <SettingsRow
            icon="account-edit-outline"
            label="Edit profile"
            description="Full name and username"
            onPress={() => navigation.navigate('EditProfile')}
          />
          <AppDivider />
          <SettingsRow
            icon="lock-outline"
            label="Change password"
            description="Update your login password"
            onPress={() => navigation.navigate('ChangePassword')}
          />
        </AppCard>
      </View>

      {/* Security section */}
      <View style={[styles.section, { marginTop: t.spacing.lg }]}>
        <AppText weight="bold" style={[styles.sectionTitle, { marginBottom: t.spacing.sm }]}>
          Security
        </AppText>
        <AppCard>
          <View style={[styles.row, { paddingVertical: t.spacing.sm }]}>
            <View style={styles.rowText}>
              <AppText weight="medium">Email verified</AppText>
            </View>
            <AppText
              weight="medium"
              color={
                user?.emailVerified ? t.colors.success : t.colors.warning
              }
            >
              {user?.emailVerified ? 'Yes' : 'No'}
            </AppText>
          </View>
          {!user?.emailVerified ? (
            <>
              <AppDivider />
              <SettingsRow
                icon="email-check-outline"
                label="Resend verification email"
                onPress={resendVerification}
              />
            </>
          ) : null}
          <AppDivider />
          <SettingsRow
            icon="devices"
            label="Active sessions"
            description="Manage devices with access"
            onPress={() => navigation.navigate('Sessions')}
          />
        </AppCard>
      </View>

      {/* Session section */}
      <View style={[styles.section, { marginTop: t.spacing.lg }]}>
        <AppText weight="bold" style={[styles.sectionTitle, { marginBottom: t.spacing.sm }]}>
          Session
        </AppText>
        <AppCard>
          <SettingsRow
            icon="logout"
            iconColor={t.colors.warning}
            label="Logout"
            onPress={logout}
          />
        </AppCard>
      </View>

      {/* Danger section */}
      <View style={[styles.section, { marginTop: t.spacing.lg }]}>
        <AppText
          weight="bold"
          color={t.colors.danger}
          style={[styles.sectionTitle, { marginBottom: t.spacing.sm }]}
        >
          Danger zone
        </AppText>
        <AppCard>
          <SettingsRow
            icon="account-remove-outline"
            iconColor={t.colors.danger}
            label="Delete account"
            description="Deactivates your account (reversible for 30 days)"
            onPress={confirmDelete}
            destructive
          />
        </AppCard>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: {},
  profileCard: { padding: 16 },
  avatarWrapper: { alignItems: 'center', marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 8 },
  avatarPlaceholder: { justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { fontSize: 32 },
  avatarHint: { fontSize: 12 },
  profileInfo: { alignItems: 'center', gap: 4 },
  section: {},
  sectionTitle: {},
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowText: { flex: 1, gap: 2 },
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  themeCard: {
    width: '22%' as any,
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderWidth: 1,
  },
  previewDots: { flexDirection: 'row', gap: 4 },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
  },
  systemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  systemRowLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  toggle: {
    width: 44,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleKnob: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  toggleKnobActive: {
    alignSelf: 'flex-end',
  },
});
