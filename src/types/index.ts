export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message: string;
};

export type PaginatedResult<T> = {
  items: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type UserRole = 'USER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SOFT_DELETED';

export type User = {
  id: string;
  email: string;
  emailVerified: boolean;
  username: string;
  fullName?: string | null;
  avatar?: string | null;
  role: UserRole;
  status: UserStatus;
  timezone?: string;
  createdAt: string;
  updatedAt: string;
};

export type HabitFrequency =
  | 'DAILY'
  | 'WEEKLY'
  | 'MONTHLY'
  | 'CUSTOM_INTERVAL'
  | 'SPECIFIC_DAYS'
  | 'TIMES_PER_PERIOD';

export type HabitType = 'SIMPLE' | 'PROGRESS' | 'ELASTIC';
export type HabitIntervalUnit = 'DAY' | 'WEEK' | 'MONTH';

// ─── Schedule (returned by GET /habits and GET /habits/:id) ──────────────────
export type HabitSchedule = {
  mode: HabitFrequency;
  intervalUnit?: HabitIntervalUnit | null;
  intervalValue?: number | null;
  anchorDate?: string | null;
  daysOfWeek?: number[];
  timesPerPeriod?: number | null;
  periodUnit?: HabitIntervalUnit | null;
};

export type Habit = {
  id: string;
  title: string;
  type: HabitType;
  iconName: string;
  iconColor: string;
  frequency: HabitFrequency;
  targetValue?: number | null;
  unit?: string | null;
  reviewWindowDays?: number | null;
  reminderTimes?: HabitReminderTime[];
  intervalUnit?: HabitIntervalUnit | null;
  intervalValue?: number | null;
  anchorDate?: string | null;
  specificDaysOfWeek?: number[];
  timesPerPeriod?: number | null;
  executionTime?: string | null;
  schedule?: HabitSchedule;
  createdAt: string;
  updatedAt: string;
};

export type HabitReminderTime = {
  id: string;
  habitId: string;
  time: string;
  createdAt: string;
};

// ─── Habit Log ────────────────────────────────────────────────────────────────
export type HabitLog = {
  id: string;
  habitId: string;
  date: string;
  periodStartDate: string;
  completedCount: number;
  value?: number | null;
  points?: number | null;
  subHabitId?: string | null;
  levelId?: string | null;
  levelNumber?: number | null;
  weekStartDate?: string | null;
  progress?: {
    currentValue: number;
    targetValue: number | null;
    progressPercentage: number | null;
    completed: boolean;
    unit?: string | null;
  } | null;
};

// ─── Due Habits (GET /habits/due) ─────────────────────────────────────────────
export type HabitDueItem = {
  id: string;
  title: string;
  iconName: string;
  iconColor: string;
  type: HabitType;
  frequency: HabitFrequency;
  executionTime?: string | null;
  periodStartDate: string;
  isCompletedForCurrentPeriod: boolean;
  progress: {
    currentValue: number;
    targetValue: number | null;
    progressPercentage: number | null;
    completed: boolean;
    unit?: string | null;
  } | null;
};

// ─── Streak (GET /habits/:id/streak) ─────────────────────────────────────────
export type HabitStreak = {
  currentStreak: number;
  longestStreak: number;
  lastCompletedAt: string | null;
};

// ─── Sub-habits (ELASTIC) ─────────────────────────────────────────────────────
export type HabitSubHabit = {
  id: string;
  habitId: string;
  title: string;
  order: number;
  hasMinimum: boolean;
  createdAt: string;
  updatedAt: string;
};

// ─── Levels (ELASTIC sub-habit) ───────────────────────────────────────────────
export type HabitLevel = {
  id: string;
  subHabitId: string;
  levelNumber: number;
  label: string;
  points: number;
  targetValue?: number | null;
  createdAt: string;
  updatedAt: string;
};

// ─── Elastic review ───────────────────────────────────────────────────────────
export type ElasticReviewEntry = { key: string; count: number };

export type ElasticReview = {
  reviewDays: number;
  windowStartDate: string;
  windowEndDate: string;
  averagePoints: number;
  missedDays: number;
  levelDistribution: ElasticReviewEntry[];
  subHabitUsage: ElasticReviewEntry[];
  recommendation: string;
};

// ─── Recurrence ──────────────────────────────────────────────────────────────
export type RecurrenceFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export type RecurrenceRule = {
  /** DAILY | WEEKLY | MONTHLY */
  FREQ: RecurrenceFrequency;
  /** Only valid when FREQ=DAILY */
  INTERVAL?: number;
};

// ─── Project ─────────────────────────────────────────────────────────────────
export type Project = {
  id: string;
  name: string;
  color: string;
  orderIndex: number;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
};

// ─── Label ───────────────────────────────────────────────────────────────────
export type Label = {
  id: string;
  name: string;
  color: string;
  createdAt: string;
  updatedAt: string;
};

// ─── Task ────────────────────────────────────────────────────────────────────
export type Task = {
  id: string;
  title: string;
  description?: string | null;
  priority: number;
  dueDate?: string | null;
  dueTimezone?: string | null;
  recurrenceRule?: string | null;
  estimatedPomodoros?: number | null;
  isCompleted: boolean;
  completedAt?: string | null;
  projectId?: string | null;
  parentTaskId?: string | null;
  createdAt: string;
  updatedAt: string;
  labels?: Label[];
  project?: Pick<Project, 'id' | 'name' | 'color'> | null;
  parentTask?: Pick<Task, 'id' | 'title'> | null;
  subtaskCount?: number;
};

// ─── Calendar ────────────────────────────────────────────────────────────────
export type CalendarDay = {
  date: string;        // 'YYYY-MM-DD'
  tasks: Task[];
};

export type CalendarData = Record<string, Task[]>;  // date key → tasks

export type PomodoroSession = {
  id: string;
  startedAt: string;
  endedAt?: string | null;
  /** Duration in minutes */
  plannedDuration: number;
  /** Duration in minutes; null while session is active */
  actualDuration?: number | null;
  isAbandoned: boolean;
  /** Added by server: !endedAt */
  isActive: boolean;
  taskId?: string | null;
  createdAt: string;
};

/** Shape returned by GET /pomodoro/stats */
export type PomodoroStats = {
  /** Count of completed (non-abandoned) sessions */
  totalSessions: number;
  /** Total focus minutes (non-abandoned) */
  totalFocusDuration: number;
  sessionsByDay: Array<{
    date: string;
    totalSessions: number;
    totalFocusDuration: number;
  }>;
};

/** Shape returned by GET /pomodoro/tasks/:id/focus-stats */
export type TaskFocusStats = {
  totalSessions: number;
  totalFocusMinutes: number;
  abandonedSessions: number;
};

export type SessionStatus = 'ACTIVE' | 'REVOKED' | 'EXPIRED';

export type Session = {
  id: string;
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
  status: SessionStatus;
};

export type AuthPayload = {
  user: User;
  token: string;
  refreshToken: string;
};

export type HabitSummary = {
  dueToday: number;
  completedToday: number;
  upcoming: number;
};

export type TaskSummary = {
  overdue: number;
  today: number;
  upcoming: number;
};

// ─── Stats domain types ───────────────────────────────────────────────────────

/** GET /stats/daily */
export type DailyStats = {
  pomodoroSessionsCount: number;
  /** Minutes */
  totalFocusDuration: number;
  habitsCompletedCount: number;
  tasksCompletedCount: number;
};

/** Single-day row in WeeklyStats breakdown */
export type WeeklyDayBreakdown = {
  date: string;
  pomodoroSessionsCount: number;
  totalFocusDuration: number;
  habitsCompletedCount: number;
};

/** GET /stats/weekly */
export type WeeklyStats = {
  totalPomodoroSessions: number;
  totalFocusDuration: number;
  habitsCompletedCount: number;
  dailyBreakdown: WeeklyDayBreakdown[];
};

/** GET /stats/overview */
export type OverviewStats = {
  activeHabitsCount: number;
  completedTasksCount: number;
  pomodoroSessionsToday: number;
  /** Minutes */
  focusTimeToday: number;
};

/** One data point in ProductivitySeries.series */
export type ProductivityPoint = {
  date: string;
  focusMinutes: number;
  sessionsCount: number;
  tasksCompleted: number;
  habitsCompleted: number;
};

/** GET /stats/productivity */
export type ProductivitySeries = {
  granularity: 'day' | 'week' | 'month';
  range: { from: string; to: string };
  series: ProductivityPoint[];
};

/** Item in FocusDistribution.byProject */
export type FocusDistributionProject = {
  projectId: string | null;
  projectName: string;
  focusMinutes: number;
};

/** Item in FocusDistribution.byTask */
export type FocusDistributionTask = {
  taskId: string;
  taskTitle: string;
  focusMinutes: number;
};

/** GET /stats/focus-distribution */
export type FocusDistribution = {
  byProject: FocusDistributionProject[];
  byTask: FocusDistributionTask[];
};

/** GET /stats/completion-rate */
export type CompletionRateStats = {
  /** Percentage 0-100 */
  taskCompletionRate: number;
  habitCompletionRate: number;
  recurringCompletionRate: number;
};

/** One day in heatmap response */
export type HeatmapPoint = {
  date: string;
  focusMinutes: number;
  sessionsCount: number;
  /** Normalized 0-100 */
  productivityScore: number;
};

/** Aggregated totals used inside CompareStats */
export type PeriodTotals = {
  focusMinutes: number;
  sessionsCount: number;
  tasksCompleted: number;
  habitsCompleted: number;
  productivityScore: number;
};

/** Value + percentage delta between two periods */
export type DeltaMetric = {
  value: number;
  percentage: number;
};

/** GET /stats/compare */
export type CompareStats = {
  current: { range: { from: string; to: string }; totals: PeriodTotals };
  previous: { range: { from: string; to: string }; totals: PeriodTotals };
  delta: {
    focusMinutes: DeltaMetric;
    sessionsCount: DeltaMetric;
    tasksCompleted: DeltaMetric;
    habitsCompleted: DeltaMetric;
    productivityScore: DeltaMetric;
  };
};

/** GET /stats/insights */
export type InsightsStats = {
  mostProductiveDayOfWeek: string | null;
  /** Minutes */
  averageFocusPerDay: number;
  longestFocusStreak: number;
  currentFocusStreak: number;
  burnoutRiskLevel: 'low' | 'moderate' | 'high';
};

// ─── Notifications ───────────────────────────────────────────────────────────

export type NotificationType =
  | 'TASK_DUE_REMINDER'
  | 'TASK_OVERDUE'
  | 'HABIT_REMINDER'
  | 'HABIT_STREAK_MILESTONE'
  | 'POMODORO_COMPLETE'
  | 'SYSTEM_ANNOUNCEMENT'
  | 'DAILY_SUMMARY';

export type AppNotification = {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown> | null;
  isRead: boolean;
  readAt?: string | null;
  scheduledFor?: string | null;
  sentAt?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type NotificationPreference = {
  id: string;
  userId: string;
  type: NotificationType;
  inAppEnabled: boolean;
  pushEnabled: boolean;
  emailEnabled: boolean;
  createdAt: string;
  updatedAt: string;
};

export type NotificationSettings = {
  id: string;
  userId: string;
  globalEnabled: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart?: string | null;
  quietHoursEnd?: string | null;
  timezone: string;
  defaultReminderMinutes: number;
  createdAt: string;
  updatedAt: string;
};

export type DeviceToken = {
  id: string;
  userId: string;
  token: string;
  platform: 'IOS' | 'ANDROID' | 'WEB';
  deviceName?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};
