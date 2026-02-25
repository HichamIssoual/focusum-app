import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { labelApi, projectApi, taskApi } from '@/api/endpoints/tasks';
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
} from '@/api/types';

export const tasksKeys = {
  all: ['tasks'] as const,
  list: (filters?: TaskFilters) => [...tasksKeys.all, 'list', { filters }] as const,
  detail: (id: string) => [...tasksKeys.all, 'detail', id] as const,
  calendar: (filters?: CalendarFilters) => [...tasksKeys.all, 'calendar', { filters }] as const,
  projects: (filters?: ListProjectsFilters) => ['projects', { filters }] as const,
  labels: () => ['labels'] as const,
};

// ─── Task queries ──────────────────────────────────────────────────────────
export const useTasks = (filters?: TaskFilters) =>
  useQuery({
    queryKey: tasksKeys.list(filters),
    queryFn: () => taskApi.list(filters),
  });

export const useTask = (id?: string) =>
  useQuery({
    queryKey: id ? tasksKeys.detail(id) : tasksKeys.detail('placeholder'),
    queryFn: () => taskApi.get(id as string),
    enabled: Boolean(id),
  });

export const useCalendar = (filters?: CalendarFilters) =>
  useQuery({
    queryKey: tasksKeys.calendar(filters),
    queryFn: () => taskApi.calendar(filters),
  });

// ─── Task mutations ────────────────────────────────────────────────────────
export const useCreateTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => taskApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: tasksKeys.all }),
  });
};

export const useUpdateTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateTaskPayload }) =>
      taskApi.update(id, payload),
    onSuccess: (updated) => {
      qc.setQueryData(tasksKeys.detail(updated.id), updated);
      qc.invalidateQueries({ queryKey: tasksKeys.all });
    },
  });
};

export const useDeleteTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskApi.remove(id),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: tasksKeys.detail(id) });
      qc.invalidateQueries({ queryKey: tasksKeys.all });
    },
  });
};

export const useToggleTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isCompleted }: { id: string; isCompleted: boolean }) =>
      taskApi.toggleCompletion(id, isCompleted),
    onSuccess: (updated) => {
      qc.setQueryData(tasksKeys.detail(updated.id), updated);
      qc.invalidateQueries({ queryKey: tasksKeys.all });
    },
  });
};

export const useDuplicateTask = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => taskApi.duplicate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: tasksKeys.all }),
  });
};

// ─── Batch mutations ───────────────────────────────────────────────────────
export const useBulkComplete = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BulkCompletionPayload) => taskApi.bulkUpdateCompletion(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: tasksKeys.all }),
  });
};

export const useBulkDelete = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: BulkDeletePayload) => taskApi.bulkDelete(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: tasksKeys.all }),
  });
};

// ─── Project queries / mutations ───────────────────────────────────────────
export const useProjects = (filters?: ListProjectsFilters) =>
  useQuery({
    queryKey: tasksKeys.projects(filters),
    queryFn: () => projectApi.list(filters),
  });

export const useCreateProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateProjectPayload) => projectApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
};

export const useUpdateProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateProjectPayload }) =>
      projectApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
};

export const useDeleteProject = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => projectApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
};

// ─── Label queries / mutations ─────────────────────────────────────────────
export const useLabels = () =>
  useQuery({
    queryKey: tasksKeys.labels(),
    queryFn: () => labelApi.list(),
  });

export const useCreateLabel = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateLabelPayload) => labelApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: tasksKeys.labels() }),
  });
};

export const useUpdateLabel = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateLabelPayload }) =>
      labelApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: tasksKeys.labels() }),
  });
};

export const useDeleteLabel = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => labelApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: tasksKeys.labels() }),
  });
};

