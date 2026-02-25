import { PropsWithChildren, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { authApi } from '@/api/endpoints/auth';
import { registerRefreshCallback, setClientTokens } from '@/api/client';
import { LoginPayload, RegisterPayload } from '@/api/types';
import { clearSnapshot, getSnapshot, saveSnapshot } from '@/services/auth-storage';
import { AuthPayload, User } from '@/types';

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated' | 'pendingVerification';

type AuthContextValue = {
  status: AuthStatus;
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<string | null>;
  setSession: (payload: AuthPayload) => Promise<void>;
  completeVerification: (user: User) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type State = {
  status: AuthStatus;
  user: User | null;
  token: string | null;
  refreshToken: string | null;
};

const initialState: State = {
  status: 'loading',
  user: null,
  token: null,
  refreshToken: null
};

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [state, setState] = useState<State>(initialState);

  const setSession = useCallback(async (payload: AuthPayload) => {
    const status = payload.user.emailVerified ? 'authenticated' : 'pendingVerification';
    
    setState({
      status,
      user: payload.user,
      token: payload.token,
      refreshToken: payload.refreshToken
    });

    // Always set tokens so verification endpoints can be accessed
    setClientTokens(payload.token);
    await saveSnapshot(payload);
  }, []);

  const completeVerification = useCallback(async (user: User) => {
    setState((prev) => ({
      ...prev,
      status: 'authenticated',
      user
    }));
    
    // Update snapshot with verified user
    const snapshot = await getSnapshot();
    if (snapshot) {
      await saveSnapshot({ ...snapshot, user });
    }
  }, []);

  const bootstrap = useCallback(async () => {
    const snapshot = await getSnapshot();
    if (!snapshot) {
      setState((prev) => ({ ...prev, status: 'unauthenticated' }));
      return;
    }

    const status = snapshot.user.emailVerified ? 'authenticated' : 'pendingVerification';
    setState({
      status,
      user: snapshot.user,
      token: snapshot.token,
      refreshToken: snapshot.refreshToken
    });
    setClientTokens(snapshot.token);
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const logout = useCallback(async () => {
    const refreshToken = state.refreshToken;
    setState({ status: 'unauthenticated', user: null, token: null, refreshToken: null });
    setClientTokens(null);
    await clearSnapshot();

    if (refreshToken) {
      try {
        await authApi.logout({ refreshToken });
      } catch (error) {
        console.warn('Failed to revoke refresh token', error);
      }
    }
  }, [state.refreshToken]);

  const refreshSession = useCallback(async () => {
    if (!state.refreshToken) {
      await logout();
      return null;
    }

    try {
      const response = await authApi.refresh({ refreshToken: state.refreshToken });
      await setSession(response);
      return response.token;
    } catch (error) {
      await logout();
      return null;
    }
  }, [logout, setSession, state.refreshToken]);

  useEffect(() => {
    registerRefreshCallback(() => refreshSession());
    return () => registerRefreshCallback(null);
  }, [refreshSession]);

  const loginHandler = useCallback(
    async (payload: LoginPayload) => {
      const response = await authApi.login(payload);
      await setSession(response);
    },
    [setSession]
  );

  const registerHandler = useCallback(
    async (payload: RegisterPayload) => {
      const response = await authApi.register(payload);
      await setSession(response);
    },
    [setSession]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      user: state.user,
      token: state.token,
      refreshToken: state.refreshToken,
      login: loginHandler,
      register: registerHandler,
      logout,
      refreshSession,
      setSession,
      completeVerification
    }),
    [
      completeVerification,
      loginHandler,
      logout,
      refreshSession,
      registerHandler,
      setSession,
      state.refreshToken,
      state.status,
      state.token,
      state.user
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuthContext must be used within AuthProvider');
  }
  return ctx;
};
