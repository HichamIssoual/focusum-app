import { api } from '../client';
import {
  CreateHabitPayload,
  CreateLevelPayload,
  CreateSubHabitPayload,
  DueHabitsFilters,
  ElasticReviewFilters,
  HabitFilters,
  HabitLogsFilters,
  LogHabitPayload,
  UpdateHabitLogPayload,
  UpdateHabitPayload,
  UpdateLevelPayload,
  UpdateSubHabitPayload,
} from '../types';
import {
  ApiResponse,
  ElasticReview,
  Habit,
  HabitDueItem,
  HabitLevel,
  HabitLog,
  HabitStreak,
  HabitSubHabit,
  PaginatedResult,
} from '@/types';

export const habitApi = {
  // ─── Habit CRUD ─────────────────────────────────────────────────────────────
  list: async (params?: HabitFilters) => {
    const { data } = await api.get<ApiResponse<PaginatedResult<Habit>>>('/habits', { params });
    return data.data;
  },

  get: async (id: string) => {
    const { data } = await api.get<ApiResponse<Habit>>(`/habits/${id}`);
    return data.data;
  },

  create: async (payload: CreateHabitPayload) => {
    const { data } = await api.post<ApiResponse<Habit>>('/habits', payload);
    return data.data;
  },

  update: async (id: string, payload: UpdateHabitPayload) => {
    const { data } = await api.patch<ApiResponse<Habit>>(`/habits/${id}`, payload);
    return data.data;
  },

  remove: async (id: string) => {
    await api.delete(`/habits/${id}`);
  },

  // ─── Due habits ──────────────────────────────────────────────────────────────
  due: async (params?: DueHabitsFilters) => {
    const { data } = await api.get<ApiResponse<HabitDueItem[]>>('/habits/due', { params });
    return data.data;
  },

  // ─── Logs ────────────────────────────────────────────────────────────────────
  logs: async (habitId: string, params?: HabitLogsFilters) => {
    const { data } = await api.get<ApiResponse<HabitLog[]>>(
      `/habits/${habitId}/logs`,
      { params },
    );
    return data.data;
  },

  logCreate: async (habitId: string, payload?: LogHabitPayload) => {
    const { data } = await api.post<ApiResponse<HabitLog>>(
      `/habits/${habitId}/log`,
      payload ?? {},
    );
    return data.data;
  },

  logUpdate: async (logId: string, payload: UpdateHabitLogPayload) => {
    const { data } = await api.patch<ApiResponse<HabitLog>>(
      `/habits/logs/${logId}`,
      payload,
    );
    return data.data;
  },

  logRemove: async (logId: string) => {
    await api.delete(`/habits/logs/${logId}`);
  },

  // ─── Streak ──────────────────────────────────────────────────────────────────
  streak: async (habitId: string) => {
    const { data } = await api.get<ApiResponse<HabitStreak>>(`/habits/${habitId}/streak`);
    return data.data;
  },

  // ─── Sub-habits (ELASTIC) ────────────────────────────────────────────────────
  subHabits: {
    list: async (habitId: string) => {
      const { data } = await api.get<ApiResponse<HabitSubHabit[]>>(
        `/habits/${habitId}/sub-habits`,
      );
      return data.data;
    },

    create: async (habitId: string, payload: CreateSubHabitPayload) => {
      const { data } = await api.post<ApiResponse<HabitSubHabit>>(
        `/habits/${habitId}/sub-habits`,
        payload,
      );
      return data.data;
    },

    update: async (habitId: string, subHabitId: string, payload: UpdateSubHabitPayload) => {
      const { data } = await api.patch<ApiResponse<HabitSubHabit>>(
        `/habits/${habitId}/sub-habits/${subHabitId}`,
        payload,
      );
      return data.data;
    },

    remove: async (habitId: string, subHabitId: string) => {
      await api.delete(`/habits/${habitId}/sub-habits/${subHabitId}`);
    },
  },

  // ─── Levels (ELASTIC sub-habit) ──────────────────────────────────────────────
  levels: {
    list: async (habitId: string, subHabitId: string) => {
      const { data } = await api.get<ApiResponse<HabitLevel[]>>(
        `/habits/${habitId}/sub-habits/${subHabitId}/levels`,
      );
      return data.data;
    },

    create: async (habitId: string, subHabitId: string, payload: CreateLevelPayload) => {
      const { data } = await api.post<ApiResponse<HabitLevel>>(
        `/habits/${habitId}/sub-habits/${subHabitId}/levels`,
        payload,
      );
      return data.data;
    },

    update: async (
      habitId: string,
      subHabitId: string,
      levelId: string,
      payload: UpdateLevelPayload,
    ) => {
      const { data } = await api.patch<ApiResponse<HabitLevel>>(
        `/habits/${habitId}/sub-habits/${subHabitId}/levels/${levelId}`,
        payload,
      );
      return data.data;
    },

    remove: async (habitId: string, subHabitId: string, levelId: string) => {
      await api.delete(`/habits/${habitId}/sub-habits/${subHabitId}/levels/${levelId}`);
    },
  },

  // ─── Elastic review ──────────────────────────────────────────────────────────
  elasticReview: async (habitId: string, params?: ElasticReviewFilters) => {
    const { data } = await api.get<ApiResponse<ElasticReview>>(
      `/habits/${habitId}/elastic-review`,
      { params },
    );
    return data.data;
  },
};
