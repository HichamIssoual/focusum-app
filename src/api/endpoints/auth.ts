import { api } from '../client';
import {
  AuthResponse,
  ForgotPasswordPayload,
  LoginPayload,
  RefreshPayload,
  RegisterPayload,
  ResetPasswordPayload
} from '../types';
import { ApiResponse, User } from '@/types';

export const authApi = {
  login: async (payload: LoginPayload) => {
    const { data } = await api.post<AuthResponse>('/auth/login', payload);
    return data.data;
  },
  register: async (payload: RegisterPayload) => {
    const { data } = await api.post<AuthResponse>('/auth/register', payload);
    return data.data;
  },
  refresh: async (payload: RefreshPayload) => {
    const { data } = await api.post<AuthResponse>('/auth/refresh', payload);
    return data.data;
  },
  logout: async (payload: RefreshPayload) => {
    await api.post<ApiResponse<null>>('/auth/logout', payload);
  },
  requestPasswordReset: async (payload: ForgotPasswordPayload) => {
    const { data } = await api.post<ApiResponse<null>>('/auth/forgot-password', payload);
    return data.message;
  },
  resetPassword: async (payload: ResetPasswordPayload) => {
    const { data } = await api.post<ApiResponse<null>>('/auth/reset-password', payload);
    return data.message;
  },
  requestEmailVerification: async () => {
    const { data } = await api.post<ApiResponse<null>>(
      '/auth/request-email-verification'
    );
    return data.message;
  },
  verifyEmail: async (code: string) => {
    const { data } = await api.post<ApiResponse<User>>('/auth/verify-email', {
      code
    });
    return data.data;
  },
  reactivate: async (payload: { email: string; password: string }) => {
    const { data } = await api.post<AuthResponse>('/auth/reactivate', payload);
    return data.data;
  }
};
