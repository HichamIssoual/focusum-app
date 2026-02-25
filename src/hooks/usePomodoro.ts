import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { pomodoroApi } from '@/api/endpoints/pomodoro';
import {
  PomodoroSessionFilters,
  PomodoroStartPayload,
  PomodoroStatsFilters,
  PomodoroStopPayload,
} from '@/api/types';

// ─── Key factory ──────────────────────────────────────────────────────────────
export const pomodoroKeys = {
  all: ['pomodoro'] as const,
  active: () => [...pomodoroKeys.all, 'active'] as const,
  sessions: (filters?: PomodoroSessionFilters) =>
    [...pomodoroKeys.all, 'sessions', { filters }] as const,
  stats: (filters?: PomodoroStatsFilters) =>
    [...pomodoroKeys.all, 'stats', { filters }] as const,
  taskStats: (taskId: string) =>
    [...pomodoroKeys.all, 'task-stats', taskId] as const,
};

// ─── Active session query (polls every 30 s to stay in sync) ─────────────────
export const useActiveSession = () =>
  useQuery({
    queryKey: pomodoroKeys.active(),
    queryFn: pomodoroApi.getActiveSession,
    refetchInterval: 30_000,
  });

// ─── Sessions list ────────────────────────────────────────────────────────────
export const usePomodoroSessions = (filters?: PomodoroSessionFilters) =>
  useQuery({
    queryKey: pomodoroKeys.sessions(filters),
    queryFn: () => pomodoroApi.listSessions(filters),
  });

// ─── Stats ────────────────────────────────────────────────────────────────────
export const usePomodoroStats = (filters?: PomodoroStatsFilters) =>
  useQuery({
    queryKey: pomodoroKeys.stats(filters),
    queryFn: () => pomodoroApi.stats(filters),
  });

// ─── Task-specific focus stats ────────────────────────────────────────────────
export const useTaskFocusStats = (taskId?: string) =>
  useQuery({
    queryKey: taskId ? pomodoroKeys.taskStats(taskId) : pomodoroKeys.taskStats('placeholder'),
    queryFn: () => pomodoroApi.taskFocusStats(taskId as string),
    enabled: Boolean(taskId),
  });

// ─── Mutations ────────────────────────────────────────────────────────────────
export const useStartSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PomodoroStartPayload) => pomodoroApi.start(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: pomodoroKeys.all }),
  });
};

export const useStopSession = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload?: PomodoroStopPayload) => pomodoroApi.stop(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: pomodoroKeys.all }),
  });
};

// ─── Legacy export kept for dashboard compatibility ───────────────────────────
/** @deprecated use usePomodoroStats instead */
export const usePomodoroActions = () => {
  const start = useStartSession();
  const stop = useStopSession();
  return { start, stop };
};

