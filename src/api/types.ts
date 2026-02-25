import {
  ApiResponse,
  AppNotification,
  AuthPayload,
  CalendarData,
  DeviceToken,
  Habit,
  HabitFrequency,
  HabitIntervalUnit,
  HabitLog,
  HabitType,
  Label,
  NotificationPreference,
  NotificationSettings,
  NotificationType,
  PaginatedResult,
  PomodoroSession,
  Project,
  Task,
  User,
} from '@/types';

export type LoginPayload = {
  identifier: string;
  password: string;
};

export type RegisterPayload = {
  email: string;
  password: string;
  username: string;
  fullName: string;
};

export type RefreshPayload = {
  refreshToken: string;
};

export type ForgotPasswordPayload = {
  email: string;
};

export type ResetPasswordPayload = {
  token: string;
  newPassword: string;
};

export type ReactivatePayload = {
  email: string;
  password: string;
};

export type VerifyEmailPayload = {
  code: string;
};

export type UpdateProfilePayload = {
  username?: string;
  fullName?: string;
};

export type ChangePasswordPayload = {
  currentPassword: string;
  newPassword: string;
};

export type HabitFilters = {
  page?: number;
  limit?: number;
};

export type DueHabitsFilters = {
  date?: string;
};

export type HabitSchedulePayload = {
  mode: HabitFrequency;
  intervalUnit?: HabitIntervalUnit;
  intervalValue?: number;
  anchorDate?: string;
  daysOfWeek?: number[];
  timesPerPeriod?: number;
  periodUnit?: HabitIntervalUnit;
};

export type CreateHabitPayload = {
  title: string;
  type?: HabitType;
  iconName?: string;
  iconColor?: string;
  executionTime?: string | null;
  frequency?: HabitFrequency;
  schedule?: HabitSchedulePayload;
  targetValue?: number | null;
  unit?: string | null;
  reviewWindowDays?: number | null;
  reminderTimes?: string[];
};

export type UpdateHabitPayload = Partial<CreateHabitPayload> & {
  reminderTimes?: string[] | null;
};

export type LogHabitPayload = {
  date?: string;
  completedCount?: number;
  value?: number;
  mode?: 'ADD' | 'REPLACE';
  subHabitId?: string;
  levelId?: string;
  levelNumber?: number;
};

export type HabitLogsFilters = {
  from?: string;
  to?: string;
};

export type UpdateHabitLogPayload = {
  completedCount?: number;
  value?: number;
};

export type CreateSubHabitPayload = {
  title: string;
  order?: number;
  hasMinimum?: boolean;
};

export type UpdateSubHabitPayload = Partial<CreateSubHabitPayload>;

export type CreateLevelPayload = {
  levelNumber: number;
  label: string;
  points: number;
  targetValue?: number;
};

export type UpdateLevelPayload = Partial<CreateLevelPayload & { targetValue: number | null }>;

export type ElasticReviewFilters = {
  days?: number;
};

export type TaskFilters = {
  today?: boolean;
  overdue?: boolean;
  upcoming?: boolean;
  projectId?: string;
  labelId?: string;
  priority?: number;
  completed?: boolean;
  notCompleted?: boolean;
  page?: number;
  limit?: number;
};

// ─── Task mutations ────────────────────────────────────────────────────────
export type CreateTaskPayload = {
  title: string;
  description?: string | null;
  priority?: number;
  dueDate?: string | null;
  dueTimezone?: string | null;
  recurrenceRule?: string | null;
  estimatedPomodoros?: number | null;
  projectId?: string | null;
  parentTaskId?: string | null;
  labelIds?: string[];
};

export type UpdateTaskPayload = Partial<CreateTaskPayload>;

// ─── Batch operations ──────────────────────────────────────────────────────
/** Backend caps at 200 IDs */
export const BATCH_MAX = 200;

export type BulkCompletionPayload = {
  taskIds: string[];
  isCompleted: boolean;
};

export type BulkDeletePayload = {
  taskIds: string[];
};

// ─── Calendar ──────────────────────────────────────────────────────────────
export type CalendarFilters = {
  from?: string;
  to?: string;
  projectId?: string;
  includeCompleted?: boolean;
};

// ─── Projects ──────────────────────────────────────────────────────────────
export type CreateProjectPayload = {
  name: string;
  color?: string;
  orderIndex?: number;
  isArchived?: boolean;
};

export type UpdateProjectPayload = Partial<CreateProjectPayload>;

export type ListProjectsFilters = {
  includeArchived?: boolean;
};

// ─── Labels ────────────────────────────────────────────────────────────────
export type CreateLabelPayload = {
  name: string;
  color?: string;
};

export type UpdateLabelPayload = Partial<CreateLabelPayload>;

export type PomodoroStartPayload = {
  /** Duration in minutes (1-240) */
  plannedDuration: number;
  taskId?: string;
};

export type PomodoroStopPayload = {
  /** Optional ISO datetime override */
  endedAt?: string;
};

export type PomodoroStatsFilters = {
  from?: string;
  to?: string;
};

/** @deprecated use PomodoroSessionFilters */
export type PomodoroFilters = {
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
};

export type PomodoroSessionFilters = PomodoroFilters;

export type SessionList = PaginatedResult<PomodoroSession>;

// ─── Stats filter types ───────────────────────────────────────────────────────

export type DailyStatsParams = { date?: string };
export type WeeklyStatsParams = { date?: string };

export type ProductivityParams = {
  from?: string;
  to?: string;
  granularity?: 'day' | 'week' | 'month';
};

export type HeatmapParams = { from?: string; to?: string };

export type CompareParams = {
  from?: string;
  to?: string;
  compareFrom?: string;
  compareTo?: string;
};

export type HabitLogList = HabitLog[];

export type AuthResponse = ApiResponse<AuthPayload>;
export type HabitsResponse = ApiResponse<PaginatedResult<Habit>>;
export type TasksResponse = ApiResponse<PaginatedResult<Task>>;
export type TaskResponse = ApiResponse<Task>;
export type ProjectsResponse = ApiResponse<Project[]>;
export type LabelsResponse = ApiResponse<Label[]>;
export type CalendarResponse = ApiResponse<CalendarData>;
export type BulkResponse = ApiResponse<{ count: number }>;
export type PomodoroSessionsResponse = ApiResponse<SessionList>;
export type UserResponse = ApiResponse<User>;

// ─── Notification payload types ──────────────────────────────────────────────

export type NotificationListParams = {
  page?: number;
  limit?: number;
  type?: NotificationType;
  isRead?: boolean;
};

export type UpdatePreferencePayload = {
  inAppEnabled?: boolean;
  pushEnabled?: boolean;
  emailEnabled?: boolean;
};

export type UpdateSettingsPayload = {
  globalEnabled?: boolean;
  quietHoursEnabled?: boolean;
  quietHoursStart?: string | null;
  quietHoursEnd?: string | null;
  timezone?: string;
  defaultReminderMinutes?: number;
};

export type RegisterDevicePayload = {
  token: string;
  platform: 'IOS' | 'ANDROID' | 'WEB';
  deviceName?: string;
};

export type NotificationsListResponse = ApiResponse<PaginatedResult<AppNotification>>;
export type NotificationResponse = ApiResponse<AppNotification>;
export type UnreadCountResponse = ApiResponse<{ count: number }>;
export type PreferencesResponse = ApiResponse<NotificationPreference[]>;
export type NotificationSettingsResponse = ApiResponse<NotificationSettings>;
export type DevicesResponse = ApiResponse<DeviceToken[]>;
