import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { habitApi } from '@/api/endpoints/habits';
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
} from '@/api/types';

// ─── Key factory ──────────────────────────────────────────────────────────────
export const habitsKeys = {
  all: ['habits'] as const,
  list: (filters?: HabitFilters) =>
    filters ? ([...habitsKeys.all, 'list', filters] as const) : ([...habitsKeys.all, 'list'] as const),
  detail: (id: string) => [...habitsKeys.all, 'detail', id] as const,
  due: (filters?: DueHabitsFilters) =>
    filters ? ([...habitsKeys.all, 'due', filters] as const) : ([...habitsKeys.all, 'due'] as const),
  logs: (habitId: string, filters?: HabitLogsFilters) =>
    filters
      ? ([...habitsKeys.detail(habitId), 'logs', filters] as const)
      : ([...habitsKeys.detail(habitId), 'logs'] as const),
  streak: (habitId: string) => [...habitsKeys.detail(habitId), 'streak'] as const,
  subHabits: (habitId: string) => [...habitsKeys.detail(habitId), 'sub-habits'] as const,
  levels: (habitId: string, subHabitId: string) =>
    [...habitsKeys.subHabits(habitId), subHabitId, 'levels'] as const,
  elasticReview: (habitId: string, params?: ElasticReviewFilters) =>
    params
      ? ([...habitsKeys.detail(habitId), 'elastic-review', params] as const)
      : ([...habitsKeys.detail(habitId), 'elastic-review'] as const),
};

// ─── Habit queries ────────────────────────────────────────────────────────────
export const useHabits = (filters?: HabitFilters) =>
  useQuery({
    queryKey: habitsKeys.list(filters),
    queryFn: () => habitApi.list(filters),
  });

export const useHabit = (id?: string) =>
  useQuery({
    queryKey: id ? habitsKeys.detail(id) : habitsKeys.detail('placeholder'),
    queryFn: () => habitApi.get(id as string),
    enabled: Boolean(id),
  });

export const useDueHabits = (params?: DueHabitsFilters) =>
  useQuery({
    queryKey: habitsKeys.due(params),
    queryFn: () => habitApi.due(params),
  });

// ─── Habit mutations ──────────────────────────────────────────────────────────
export const useCreateHabit = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateHabitPayload) => habitApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: habitsKeys.all }),
  });
};

export const useUpdateHabit = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateHabitPayload }) =>
      habitApi.update(id, payload),
    onSuccess: (updated) => {
      qc.setQueryData(habitsKeys.detail(updated.id), updated);
      qc.invalidateQueries({ queryKey: habitsKeys.all });
    },
  });
};

export const useDeleteHabit = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => habitApi.remove(id),
    onMutate: (id) => {
      // Optimistically remove the habit from all due-items caches
      qc.setQueriesData<import('@/types').HabitDueItem[]>(
        { queryKey: habitsKeys.due() },
        (old) => (old ? old.filter((item) => item.id !== id) : old),
      );
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: habitsKeys.all }),
  });
};

// ─── Log queries ──────────────────────────────────────────────────────────────
export const useHabitLogs = (habitId?: string, filters?: HabitLogsFilters) =>
  useQuery({
    queryKey: habitId
      ? habitsKeys.logs(habitId, filters)
      : habitsKeys.logs('placeholder', filters),
    queryFn: () => habitApi.logs(habitId as string, filters),
    enabled: Boolean(habitId),
  });

// ─── Log mutations ────────────────────────────────────────────────────────────
export const useLogHabit = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      habitId,
      payload,
    }: {
      habitId: string;
      payload?: LogHabitPayload;
    }) => habitApi.logCreate(habitId, payload),
    onSuccess: (log, { habitId }) => {
      // Use the server response to optimistically update due-items cache
      qc.setQueriesData<import('@/types').HabitDueItem[]>(
        { queryKey: habitsKeys.due() },
        (old) => {
          if (!old) return old;
          return old.map((item) => {
            if (item.id !== habitId) return item;
            return {
              ...item,
              isCompletedForCurrentPeriod: log.progress?.completed ?? true,
              progress: log.progress
                ? {
                    currentValue: log.progress.currentValue,
                    targetValue: log.progress.targetValue,
                    progressPercentage: log.progress.progressPercentage,
                    completed: log.progress.completed,
                    unit: log.progress.unit ?? null,
                  }
                : item.progress,
            };
          });
        },
      );
      qc.invalidateQueries({ queryKey: habitsKeys.logs(habitId) });
      qc.invalidateQueries({ queryKey: habitsKeys.due() });
      qc.invalidateQueries({ queryKey: habitsKeys.streak(habitId) });
    },
  });
};

export const useUpdateHabitLog = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      logId,
      payload,
    }: {
      logId: string;
      habitId: string;
      payload: UpdateHabitLogPayload;
    }) => habitApi.logUpdate(logId, payload),
    onSuccess: (_log, { habitId }) => {
      qc.invalidateQueries({ queryKey: habitsKeys.logs(habitId) });
      qc.invalidateQueries({ queryKey: habitsKeys.due() });
      qc.invalidateQueries({ queryKey: habitsKeys.streak(habitId) });
    },
  });
};

export const useDeleteHabitLog = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ logId }: { logId: string; habitId: string }) =>
      habitApi.logRemove(logId),
    onSuccess: (_v, { habitId }) => {
      qc.invalidateQueries({ queryKey: habitsKeys.logs(habitId) });
      qc.invalidateQueries({ queryKey: habitsKeys.streak(habitId) });
      qc.invalidateQueries({ queryKey: habitsKeys.due() });
    },
  });
};

// ─── Streak query ─────────────────────────────────────────────────────────────
export const useHabitStreak = (habitId?: string) =>
  useQuery({
    queryKey: habitId ? habitsKeys.streak(habitId) : habitsKeys.streak('placeholder'),
    queryFn: () => habitApi.streak(habitId as string),
    enabled: Boolean(habitId),
  });

// ─── Sub-habit queries ────────────────────────────────────────────────────────
export const useSubHabits = (habitId?: string) =>
  useQuery({
    queryKey: habitId ? habitsKeys.subHabits(habitId) : habitsKeys.subHabits('placeholder'),
    queryFn: () => habitApi.subHabits.list(habitId as string),
    enabled: Boolean(habitId),
  });

// ─── Sub-habit mutations ──────────────────────────────────────────────────────
export const useCreateSubHabit = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      habitId,
      payload,
    }: {
      habitId: string;
      payload: CreateSubHabitPayload;
    }) => habitApi.subHabits.create(habitId, payload),
    onSuccess: (_sh, { habitId }) => {
      qc.invalidateQueries({ queryKey: habitsKeys.subHabits(habitId) });
    },
  });
};

export const useUpdateSubHabit = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      habitId,
      subHabitId,
      payload,
    }: {
      habitId: string;
      subHabitId: string;
      payload: UpdateSubHabitPayload;
    }) => habitApi.subHabits.update(habitId, subHabitId, payload),
    onSuccess: (_sh, { habitId }) => {
      qc.invalidateQueries({ queryKey: habitsKeys.subHabits(habitId) });
    },
  });
};

export const useDeleteSubHabit = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ habitId, subHabitId }: { habitId: string; subHabitId: string }) =>
      habitApi.subHabits.remove(habitId, subHabitId),
    onSuccess: (_v, { habitId }) => {
      qc.invalidateQueries({ queryKey: habitsKeys.subHabits(habitId) });
    },
  });
};

// ─── Level queries ────────────────────────────────────────────────────────────
export const useLevels = (habitId?: string, subHabitId?: string) =>
  useQuery({
    queryKey:
      habitId && subHabitId
        ? habitsKeys.levels(habitId, subHabitId)
        : habitsKeys.levels('placeholder', 'placeholder'),
    queryFn: () => habitApi.levels.list(habitId as string, subHabitId as string),
    enabled: Boolean(habitId) && Boolean(subHabitId),
  });

// ─── Level mutations ──────────────────────────────────────────────────────────
export const useCreateLevel = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      habitId,
      subHabitId,
      payload,
    }: {
      habitId: string;
      subHabitId: string;
      payload: CreateLevelPayload;
    }) => habitApi.levels.create(habitId, subHabitId, payload),
    onSuccess: (_lv, { habitId, subHabitId }) => {
      qc.invalidateQueries({ queryKey: habitsKeys.levels(habitId, subHabitId) });
    },
  });
};

export const useUpdateLevel = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      habitId,
      subHabitId,
      levelId,
      payload,
    }: {
      habitId: string;
      subHabitId: string;
      levelId: string;
      payload: UpdateLevelPayload;
    }) => habitApi.levels.update(habitId, subHabitId, levelId, payload),
    onSuccess: (_lv, { habitId, subHabitId }) => {
      qc.invalidateQueries({ queryKey: habitsKeys.levels(habitId, subHabitId) });
    },
  });
};

export const useDeleteLevel = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      habitId,
      subHabitId,
      levelId,
    }: {
      habitId: string;
      subHabitId: string;
      levelId: string;
    }) => habitApi.levels.remove(habitId, subHabitId, levelId),
    onSuccess: (_v, { habitId, subHabitId }) => {
      qc.invalidateQueries({ queryKey: habitsKeys.levels(habitId, subHabitId) });
    },
  });
};

// ─── Elastic review query ─────────────────────────────────────────────────────
export const useElasticReview = (habitId?: string, params?: ElasticReviewFilters) =>
  useQuery({
    queryKey: habitId
      ? habitsKeys.elasticReview(habitId, params)
      : habitsKeys.elasticReview('placeholder'),
    queryFn: () => habitApi.elasticReview(habitId as string, params),
    enabled: Boolean(habitId),
  });
