import { api } from '../client';
import {
  BulkCompletionPayload,
  BulkDeletePayload,
  CalendarFilters,
  CreateLabelPayload,
  CreateProjectPayload,
  CreateTaskPayload,
  ListProjectsFilters,
  TaskFilters,
  UpdateLabelPayload,
  UpdateProjectPayload,
  UpdateTaskPayload,
} from '../types';
import {
  ApiResponse,
  CalendarData,
  Label,
  PaginatedResult,
  Project,
  Task,
} from '@/types';

// ─── Tasks ─────────────────────────────────────────────────────────────────
export const taskApi = {
  list: async (params?: TaskFilters) => {
    const { data } = await api.get<ApiResponse<PaginatedResult<Task>>>('/tasks', { params });
    return data.data;
  },

  get: async (id: string) => {
    const { data } = await api.get<ApiResponse<Task>>(`/tasks/${id}`);
    return data.data;
  },

  create: async (payload: CreateTaskPayload) => {
    const { data } = await api.post<ApiResponse<Task>>('/tasks', payload);
    return data.data;
  },

  update: async (id: string, payload: UpdateTaskPayload) => {
    const { data } = await api.patch<ApiResponse<Task>>(`/tasks/${id}`, payload);
    return data.data;
  },

  remove: async (id: string) => {
    await api.delete(`/tasks/${id}`);
  },

  toggleCompletion: async (id: string, isCompleted: boolean) => {
    const { data } = await api.patch<ApiResponse<Task>>(`/tasks/${id}/completion`, {
      isCompleted,
    });
    return data.data;
  },

  duplicate: async (id: string) => {
    const { data } = await api.post<ApiResponse<Task>>(`/tasks/${id}/duplicate`);
    return data.data;
  },

  bulkUpdateCompletion: async (payload: BulkCompletionPayload) => {
    const { data } = await api.post<ApiResponse<{ count: number }>>(
      '/tasks/bulk/completion',
      payload,
    );
    return data.data;
  },

  bulkDelete: async (payload: BulkDeletePayload) => {
    const { data } = await api.delete<ApiResponse<{ count: number }>>('/tasks/bulk', {
      data: payload,
    });
    return data.data;
  },

  calendar: async (params?: CalendarFilters) => {
    const { data } = await api.get<ApiResponse<CalendarData>>('/tasks/calendar', { params });
    return data.data;
  },
};

// ─── Projects ──────────────────────────────────────────────────────────────
export const projectApi = {
  list: async (params?: ListProjectsFilters) => {
    const { data } = await api.get<ApiResponse<Project[]>>('/tasks/projects', { params });
    return data.data;
  },

  create: async (payload: CreateProjectPayload) => {
    const { data } = await api.post<ApiResponse<Project>>('/tasks/projects', payload);
    return data.data;
  },

  update: async (id: string, payload: UpdateProjectPayload) => {
    const { data } = await api.patch<ApiResponse<Project>>(`/tasks/projects/${id}`, payload);
    return data.data;
  },

  remove: async (id: string) => {
    await api.delete(`/tasks/projects/${id}`);
  },
};

// ─── Labels ────────────────────────────────────────────────────────────────
export const labelApi = {
  list: async () => {
    const { data } = await api.get<ApiResponse<Label[]>>('/tasks/labels');
    return data.data;
  },

  create: async (payload: CreateLabelPayload) => {
    const { data } = await api.post<ApiResponse<Label>>('/tasks/labels', payload);
    return data.data;
  },

  update: async (id: string, payload: UpdateLabelPayload) => {
    const { data } = await api.patch<ApiResponse<Label>>(`/tasks/labels/${id}`, payload);
    return data.data;
  },

  remove: async (id: string) => {
    await api.delete(`/tasks/labels/${id}`);
  },
};

