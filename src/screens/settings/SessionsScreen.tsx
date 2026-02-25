import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { PrimaryButton } from '@/components/PrimaryButton';
import { sessionApi } from '@/api/endpoints/user';
import { useAuth } from '@/hooks/useAuth';
import { getErrorMessage } from '@/utils/error';
import { formatDate } from '@/utils/date';
import { SettingsStackParamList } from '@/navigation/MainTabs';
import { Session } from '@/types';
import { theme, useAppTheme } from '@/theme';

export const SessionsScreen = ({}: NativeStackScreenProps<
  SettingsStackParamList,
  'Sessions'
>) => {
  const { logout } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const t = useAppTheme();

  const statusColor: Record<Session['status'], string> = {
    ACTIVE: t.colors.success,
    REVOKED: t.colors.danger,
    EXPIRED: t.colors.textMuted
  };

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const result = await sessionApi.listSessions({ limit: 50 });
      setSessions(result.items);
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load(true);
  };

  const revokeSession = (sessionId: string) => {
    Alert.alert('Revoke session', 'This session will be logged out immediately.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Revoke',
        style: 'destructive',
        onPress: async () => {
          try {
            await sessionApi.revokeSession(sessionId);
            setSessions((prev) =>
              prev.map((s) =>
                s.id === sessionId ? { ...s, status: 'REVOKED', revokedAt: new Date().toISOString() } : s
              )
            );
          } catch (error) {
            Alert.alert('Error', getErrorMessage(error));
          }
        }
      }
    ]);
  };

  const logoutAll = () => {
    Alert.alert(
      'Logout all sessions',
      'All devices will be logged out, including this one.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout all',
          style: 'destructive',
          onPress: async () => {
            try {
              const result = await sessionApi.logoutAllSessions();
              Alert.alert(
                'Done',
                `${result.revokedCount} session(s) revoked. You will now be logged out.`,
                [{ text: 'OK', onPress: logout }]
              );
            } catch (error) {
              Alert.alert('Error', getErrorMessage(error));
            }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: Session }) => (
    <Card style={styles.sessionCard}>
      <View style={styles.sessionRow}>
        <View style={styles.sessionInfo}>
          <AppText weight="medium" style={{ color: statusColor[item.status] }}>
            {item.status}
          </AppText>
          <AppText muted style={styles.sessionDate}>
            Created: {formatDate(item.createdAt)}
          </AppText>
          <AppText muted style={styles.sessionDate}>
            Expires: {formatDate(item.expiresAt)}
          </AppText>
          {item.revokedAt ? (
            <AppText muted style={styles.sessionDate}>
              Revoked: {formatDate(item.revokedAt)}
            </AppText>
          ) : null}
        </View>
        {item.status === 'ACTIVE' ? (
          <TouchableOpacity onPress={() => revokeSession(item.id)} style={styles.revokeBtn}>
            <AppText style={{ color: t.colors.danger }} weight="medium">
              Revoke
            </AppText>
          </TouchableOpacity>
        ) : null}
      </View>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={t.colors.accent} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: t.colors.background }]}>
      <FlatList
        data={sessions}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <AppText muted style={styles.empty}>No sessions found.</AppText>
        }
        ListHeaderComponent={
          <View style={styles.header}>
            <AppText muted>
              {sessions.filter((s) => s.status === 'ACTIVE').length} active session(s)
            </AppText>
            <PrimaryButton title="Logout all sessions" variant="secondary" onPress={logoutAll} />
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: theme.spacing.md, gap: theme.spacing.sm },
  header: { marginBottom: theme.spacing.md, gap: theme.spacing.sm },
  sessionCard: { padding: theme.spacing.md },
  sessionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  sessionInfo: { flex: 1, gap: 4 },
  sessionDate: { fontSize: 12 },
  revokeBtn: { paddingLeft: theme.spacing.md, paddingTop: 2 },
  empty: { textAlign: 'center', marginTop: theme.spacing.xl }
});
