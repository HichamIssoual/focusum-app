/**
 * useMonthHeatmap — computes per-day completion summaries for the visible month.
 *
 * Uses client-side `isDueOnDate()` to determine which habits are due each day,
 * and fetches logs per-habit for the month to check completions.
 *
 * Returns a Record<string, DaySummary> compatible with HabitMiniCalendar.
 */
import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import {
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  startOfDay,
  startOfMonth,
} from 'date-fns';

import { habitApi } from '@/api/endpoints/habits';
import { habitsKeys } from './useHabits';
import type { Habit, HabitLog } from '@/types';
import type { DaySummary } from '@/components/habits/HabitMiniCalendar';

// ─── isDueOnDate ──────────────────────────────────────────────────────────────
function isDueOnDate(habit: Habit, date: Date): boolean {
  // A habit cannot be due before its creation date
  if (habit.createdAt) {
    const createdDay = startOfDay(new Date(habit.createdAt));
    if (startOfDay(date) < createdDay) return false;
  }

  const dow = getDay(date); // 0=Sun … 6=Sat

  switch (habit.frequency) {
    case 'DAILY':
      return true;

    case 'SPECIFIC_DAYS': {
      const days = habit.specificDaysOfWeek ?? habit.schedule?.daysOfWeek ?? [];
      return days.includes(dow);
    }

    case 'WEEKLY': {
      if (habit.anchorDate) {
        return getDay(new Date(habit.anchorDate)) === dow;
      }
      return dow === 1; // default Monday
    }

    case 'MONTHLY': {
      if (habit.anchorDate) {
        return new Date(habit.anchorDate).getDate() === date.getDate();
      }
      return date.getDate() === 1;
    }

    case 'CUSTOM_INTERVAL': {
      const anchor = habit.anchorDate ? new Date(habit.anchorDate) : null;
      const interval = habit.intervalValue;
      if (!anchor || !interval) return false;

      const unit = habit.intervalUnit ?? 'DAY';
      const diffMs = date.getTime() - anchor.getTime();
      const diffDays = Math.floor(diffMs / 86_400_000);
      if (diffDays < 0) return false;

      if (unit === 'DAY') return diffDays % interval === 0;
      if (unit === 'WEEK') return diffDays % (interval * 7) === 0;
      // MONTH — compare by calendar month offset + same day
      const mDiff =
        (date.getFullYear() - anchor.getFullYear()) * 12 +
        (date.getMonth() - anchor.getMonth());
      return (
        mDiff >= 0 &&
        mDiff % interval === 0 &&
        date.getDate() === anchor.getDate()
      );
    }

    case 'TIMES_PER_PERIOD':
      // "X times per period" — habit is relevant any day
      return true;

    default:
      return true;
  }
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useMonthHeatmap(habits: Habit[], month: Date) {
  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const from = format(monthStart, 'yyyy-MM-dd');
  const to = format(monthEnd, 'yyyy-MM-dd');

  // One query per habit to fetch logs for the visible month
  const logQueries = useQueries({
    queries: habits.map((h) => ({
      queryKey: habitsKeys.logs(h.id, { from, to }),
      queryFn: () => habitApi.logs(h.id, { from, to }),
      staleTime: 5 * 60 * 1000, // cache for 5 min
      enabled: habits.length > 0,
    })),
  });

  const isLoading = logQueries.some((q) => q.isLoading);

  const summaries = useMemo<Record<string, DaySummary>>(() => {
    if (isLoading || habits.length === 0) return {};

    // Build log-date sets per habit
    const logDateSets: Record<string, Set<string>> = {};
    habits.forEach((h, i) => {
      const logs = (logQueries[i]?.data as HabitLog[] | undefined) ?? [];
      logDateSets[h.id] = new Set(logs.map((l) => l.date.slice(0, 10)));
    });

    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const map: Record<string, DaySummary> = {};

    for (const day of days) {
      const dateStr = format(day, 'yyyy-MM-dd');
      const dueHabits = habits.filter((h) => isDueOnDate(h, day));
      const total = dueHabits.length;
      if (total === 0) continue;

      const completed = dueHabits.filter(
        (h) => logDateSets[h.id]?.has(dateStr),
      ).length;

      map[dateStr] = {
        date: day,
        total,
        completed,
        ratio: total > 0 ? completed / total : 0,
      };
    }

    return map;
  }, [habits, logQueries, isLoading, from, to]);

  return { summaries, isLoading };
}
