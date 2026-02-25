import {
  CompareParams,
  DailyStatsParams,
  HeatmapParams,
  ProductivityParams,
  WeeklyStatsParams,
} from '../types';
import {
  ApiResponse,
  CompareStats,
  CompletionRateStats,
  DailyStats,
  FocusDistribution,
  HeatmapPoint,
  InsightsStats,
  OverviewStats,
  ProductivitySeries,
  WeeklyStats,
} from '@/types';
import { api } from '../client';

export const statsApi = {
  /** GET /stats/daily */
  daily: async (params?: DailyStatsParams): Promise<DailyStats> => {
    const { data } = await api.get<ApiResponse<DailyStats>>('/stats/daily', { params });
    return data.data;
  },

  /** GET /stats/weekly */
  weekly: async (params?: WeeklyStatsParams): Promise<WeeklyStats> => {
    const { data } = await api.get<ApiResponse<WeeklyStats>>('/stats/weekly', { params });
    return data.data;
  },

  /** GET /stats/overview */
  overview: async (): Promise<OverviewStats> => {
    const { data } = await api.get<ApiResponse<OverviewStats>>('/stats/overview');
    return data.data;
  },

  /** GET /stats/productivity?from&to&granularity */
  productivity: async (params?: ProductivityParams): Promise<ProductivitySeries> => {
    const { data } = await api.get<ApiResponse<ProductivitySeries>>('/stats/productivity', { params });
    return data.data;
  },

  /** GET /stats/focus-distribution */
  focusDistribution: async (): Promise<FocusDistribution> => {
    const { data } = await api.get<ApiResponse<FocusDistribution>>('/stats/focus-distribution');
    return data.data;
  },

  /** GET /stats/completion-rate — fixed 30-day window */
  completionRate: async (): Promise<CompletionRateStats> => {
    const { data } = await api.get<ApiResponse<CompletionRateStats>>('/stats/completion-rate');
    return data.data;
  },

  /** GET /stats/heatmap?from&to — daily normalized 0-100 */
  heatmap: async (params?: HeatmapParams): Promise<HeatmapPoint[]> => {
    const { data } = await api.get<ApiResponse<HeatmapPoint[]>>('/stats/heatmap', { params });
    return data.data;
  },

  /** GET /stats/compare?from&to&compareFrom&compareTo */
  compare: async (params?: CompareParams): Promise<CompareStats> => {
    const { data } = await api.get<ApiResponse<CompareStats>>('/stats/compare', { params });
    return data.data;
  },

  /** GET /stats/insights — lastest 30-day insight window */
  insights: async (): Promise<InsightsStats> => {
    const { data } = await api.get<ApiResponse<InsightsStats>>('/stats/insights');
    return data.data;
  },
};
