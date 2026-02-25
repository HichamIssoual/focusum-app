import { formatDate } from '@/utils/date';

describe('formatDate', () => {
  it('formats ISO date strings', () => {
    expect(formatDate('2025-01-02T00:00:00.000Z')).toBe('Jan 2, 2025');
  });

  it('returns fallback for invalid values', () => {
    expect(formatDate(undefined)).toBe('No date');
  });
});
