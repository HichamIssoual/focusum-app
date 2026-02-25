import { api } from '../client';
import { PomodoroSessionFilters, PomodoroStartPayload, PomodoroStatsFilters, PomodoroStopPayload } from '../types';
import { ApiResponse, PaginatedResult, PomodoroSession, PomodoroStats, TaskFocusStats } from '@/types';

export const pomodoroApi = {
  /**
   * Start a Pomodoro session.
   * plannedDuration must be in **minutes** (1-240).
   * Returns 409 POMODORO_ACTIVE if a session is already running.
   */
  start: async (payload: PomodoroStartPayload): Promise<PomodoroSession> => {
    const { data } = await api.post<ApiResponse<PomodoroSession>>('/pomodoro/start', payload);
    return data.data;
  },

  /**
   * Stop the caller's active session.
   * Body is optional (server uses current time if endedAt omitted).
   * Returns 404 POMODORO_NOT_FOUND if no active session exists.
   */
  stop: async (payload?: PomodoroStopPayload): Promise<PomodoroSession> => {
    const { data } = await api.post<ApiResponse<PomodoroSession>>('/pomodoro/stop', payload ?? {});
    return data.data;
  },

  /**
   * Probe for an active session: fetches the most-recent session and
   * returns it only if isActive === true (server sets isActive = !endedAt).
   */
  getActiveSession: async (): Promise<PomodoroSession | null> => {
    const { data } = await api.get<ApiResponse<PaginatedResult<PomodoroSession>>>(
      '/pomodoro/sessions',
      { params: { limit: 1, page: 1 } },
    );
    const first = data.data.items[0];
    return first?.isActive ? first : null;
  },

  /** Paginated list of sessions, optionally filtered by date range. */
  listSessions: async (params?: PomodoroSessionFilters): Promise<PaginatedResult<PomodoroSession>> => {
    const { data } = await api.get<ApiResponse<PaginatedResult<PomodoroSession>>>(
      '/pomodoro/sessions',
      { params },
    );
    return data.data;
  },

  /** Get a single session by id. */
  getSession: async (id: string): Promise<PomodoroSession> => {
    const { data } = await api.get<ApiResponse<PomodoroSession>>(`/pomodoro/sessions/${id}`);
    return data.data;
  },

  /**
   * Global stats (completed, non-abandoned only).
   * Returns totalSessions, totalFocusDuration (minutes), sessionsByDay[].
   */
  stats: async (params?: PomodoroStatsFilters): Promise<PomodoroStats> => {
    const { data } = await api.get<ApiResponse<PomodoroStats>>('/pomodoro/stats', { params });
    return data.data;
  },

  /**
   * Pomodoro stats for a specific task (all ended sessions for that task).
   * Returns totalSessions, totalFocusMinutes, abandonedSessions.
   */
  taskFocusStats: async (taskId: string): Promise<TaskFocusStats> => {
    const { data } = await api.get<ApiResponse<TaskFocusStats>>(
      `/pomodoro/tasks/${taskId}/focus-stats`,
    );
    return data.data;
  },
};

