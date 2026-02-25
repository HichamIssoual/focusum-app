import { RecurrenceFrequency } from '@/types';
import { RecurrenceValue } from '@/components/tasks/RecurrencePicker';

/**
 * Encode a RecurrenceValue into the backend's iCal-like string.
 * Returns null if no frequency is selected.
 */
export const encodeRecurrenceRule = (v: RecurrenceValue): string | null => {
  if (!v.freq) return null;
  let rule = `FREQ=${v.freq}`;
  if (v.freq === 'DAILY' && v.interval && v.interval >= 2) {
    rule += `;INTERVAL=${v.interval}`;
  }
  return rule;
};

/**
 * Decode a backend recurrence string into a RecurrenceValue.
 * Returns { freq: null, interval: null } if input is null/empty.
 */
export const decodeRecurrenceRule = (rule?: string | null): RecurrenceValue => {
  if (!rule) return { freq: null, interval: null };

  const parts = Object.fromEntries(
    rule.split(';').map((p) => {
      const [k, v] = p.split('=');
      return [k, v];
    }),
  );

  const freq = (parts['FREQ'] as RecurrenceFrequency) ?? null;
  const interval = parts['INTERVAL'] ? parseInt(parts['INTERVAL'], 10) : null;

  return {
    freq,
    interval: Number.isFinite(interval) ? interval : null,
  };
};
