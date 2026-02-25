import { useQuery } from '@tanstack/react-query';
import { statsApi } from '@/api/endpoints/stats';
import {
  CompareParams,
  DailyStatsParams,
  HeatmapParams,
  ProductivityParams,
  WeeklyStatsParams,
} from '@/api/types';

// ─── Query key factory ────────────────────────────────────────────────────────

export const statsKeys = {
  all: ['stats'] as const,
  daily: (params?: DailyStatsParams) => ['stats', 'daily', params] as const,
  weekly: (params?: WeeklyStatsParams) => ['stats', 'weekly', params] as const,
  overview: () => ['stats', 'overview'] as const,
  productivity: (params?: ProductivityParams) => ['stats', 'productivity', params] as const,
  focusDistribution: () => ['stats', 'focus-distribution'] as const,
  completionRate: () => ['stats', 'completion-rate'] as const,
  heatmap: (params?: HeatmapParams) => ['stats', 'heatmap', params] as const,
  compare: (params?: CompareParams) => ['stats', 'compare', params] as const,
  insights: () => ['stats', 'insights'] as const,
};

// ─── Hooks ────────────────────────────────────────────────────────────────────

export const useDailyStats = (params?: DailyStatsParams) =>
  useQuery({
    queryKey: statsKeys.daily(params),
    queryFn: () => statsApi.daily(params),
  });

export const useWeeklyStats = (params?: WeeklyStatsParams) =>
  useQuery({
    queryKey: statsKeys.weekly(params),
    queryFn: () => statsApi.weekly(params),
  });

export const useOverviewStats = () =>
  useQuery({
    queryKey: statsKeys.overview(),
    queryFn: statsApi.overview,
  });

export const useProductivityStats = (params?: ProductivityParams) =>
  useQuery({
    queryKey: statsKeys.productivity(params),
    queryFn: () => statsApi.productivity(params),
  });

export const useFocusDistribution = () =>
  useQuery({
    queryKey: statsKeys.focusDistribution(),
    queryFn: statsApi.focusDistribution,
  });

export const useCompletionRate = () =>
  useQuery({
    queryKey: statsKeys.completionRate(),
    queryFn: statsApi.completionRate,
  });

export const useHeatmapStats = (params?: HeatmapParams) =>
  useQuery({
    queryKey: statsKeys.heatmap(params),
    queryFn: () => statsApi.heatmap(params),
  });

export const useCompareStats = (params?: CompareParams) =>
  useQuery({
    queryKey: statsKeys.compare(params),
    queryFn: () => statsApi.compare(params),
    // Only run when at least a "from" date is provided so the UI
    // can show a skeleton until the user picks dates.
    enabled: !!(params?.from),
  });

export const useInsightsStats = () =>
  useQuery({
    queryKey: statsKeys.insights(),
    queryFn: statsApi.insights,
  });
