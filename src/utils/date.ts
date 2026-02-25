import { format, isValid, parse, parseISO } from 'date-fns';

export const formatDate = (value?: string | null, fallback = 'No date') => {
  if (!value) {
    return fallback;
  }
  try {
    return format(parseISO(value), 'MMM d, yyyy');
  } catch {
    return fallback;
  }
};

export const formatTime = (value?: string | null, fallback = '--:--') => {
  if (!value) {
    return fallback;
  }
  try {
    return format(parseISO(value), 'HH:mm');
  } catch {
    return fallback;
  }
};

/** Format a Date object to ISO 8601 string (YYYY-MM-DD) for API payloads */
export const toISODate = (date: Date): string => format(date, 'yyyy-MM-dd');

/** Try to parse a 'YYYY-MM-DD' user input string into a Date */
export const parseDateInput = (input: string): Date | null => {
  const parsed = parse(input.trim(), 'yyyy-MM-dd', new Date());
  return isValid(parsed) ? parsed : null;
};

/** Format a calendar day key (YYYY-MM-DD) to human-readable section header */
export const formatCalendarDay = (dateKey: string): string => {
  const parsed = parseDateInput(dateKey);
  if (!parsed) return dateKey;
  return format(parsed, 'EEEE, MMM d');
};
