import { api } from '../client';
import { ChangePasswordPayload, UpdateProfilePayload } from '../types';
import { ApiResponse, PaginatedResult, Session, User } from '@/types';

export const userApi = {
  getMe: async (): Promise<User> => {
    const { data } = await api.get<ApiResponse<User>>('/me');
    return data.data;
  },

  updateProfile: async (payload: UpdateProfilePayload): Promise<User> => {
    const { data } = await api.patch<ApiResponse<User>>('/me', payload);
    return data.data;
  },

  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    await api.patch<ApiResponse<null>>('/me/password', payload);
  },

  uploadAvatar: async (uri: string): Promise<User> => {
    const formData = new FormData();
    const filename = uri.split('/').pop() ?? 'avatar.jpg';
    const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg';
    const mimeType = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';

    // React Native FormData accepts the object shape directly
    formData.append('avatar', {
      uri,
      name: filename,
      type: mimeType,
    } as unknown as Blob);

    const { data } = await api.post<ApiResponse<User>>('/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },

  deleteAccount: async (): Promise<void> => {
    await api.delete<ApiResponse<null>>('/me');
  },
};

export const sessionApi = {
  listSessions: async (params?: {
    page?: number;
    limit?: number;
    includeRevoked?: boolean;
  }): Promise<PaginatedResult<Session>> => {
    const { data } = await api.get<ApiResponse<PaginatedResult<Session>>>(
      '/auth/sessions',
      { params }
    );
    return data.data;
  },

  revokeSession: async (sessionId: string): Promise<void> => {
    await api.delete<ApiResponse<null>>(`/auth/sessions/${sessionId}`);
  },

  logoutAllSessions: async (): Promise<{ revokedCount: number }> => {
    const { data } = await api.post<ApiResponse<{ revokedCount: number }>>(
      '/auth/logout-all-sessions'
    );
    return data.data;
  },
};
