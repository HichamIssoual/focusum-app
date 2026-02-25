import * as SecureStore from 'expo-secure-store';

import { AuthPayload, User } from '@/types';

const STORAGE_KEY = 'focusum_auth';
const LEGACY_KEY = 'focusum/auth'; // was invalid; migrated on first read
const SNAPSHOT_VERSION = 1;

export type AuthSnapshot = AuthPayload & {
  version?: number;
};

const isValidSnapshot = (data: unknown): data is AuthSnapshot => {
  if (!data || typeof data !== 'object') return false;
  const snapshot = data as Record<string, unknown>;
  return (
    typeof snapshot.token === 'string' &&
    typeof snapshot.refreshToken === 'string' &&
    typeof snapshot.user === 'object' &&
    snapshot.user !== null &&
    typeof (snapshot.user as User).id === 'string' &&
    typeof (snapshot.user as User).email === 'string'
  );
};

export const saveSnapshot = async (payload: AuthSnapshot) => {
  const versionedPayload = { ...payload, version: SNAPSHOT_VERSION };
  await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(versionedPayload));
};

export const getSnapshot = async (): Promise<AuthSnapshot | null> => {
  try {
    // Migrate from legacy invalid key if present
    let raw = await SecureStore.getItemAsync(STORAGE_KEY);
    if (!raw) {
      try {
        const legacyRaw = await SecureStore.getItemAsync(LEGACY_KEY);
        if (legacyRaw) {
          await SecureStore.setItemAsync(STORAGE_KEY, legacyRaw);
          await SecureStore.deleteItemAsync(LEGACY_KEY);
          raw = legacyRaw;
        }
      } catch {
        // Legacy key may also fail; ignore
      }
    }
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!isValidSnapshot(parsed)) {
      console.warn('Invalid auth snapshot schema, clearing storage');
      await clearSnapshot();
      return null;
    }

    return parsed;
  } catch (error) {
    console.warn('Failed to parse auth snapshot', error);
    await clearSnapshot();
    return null;
  }
};

export const clearSnapshot = async () => {
  try {
    await SecureStore.deleteItemAsync(STORAGE_KEY);
  } catch (error) {
    console.warn('Failed to clear auth snapshot', error);
  }
};
