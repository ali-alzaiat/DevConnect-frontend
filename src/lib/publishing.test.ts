import { describe, expect, it } from 'vitest';
import {
  combineDateAndTime,
  defaultScheduleTime,
  formatPublishTime,
  isValidScheduleTime,
  nextWholeHour,
  toTimeValue
} from './publishing';

const now = new Date(2026, 11, 19, 10, 30);

describe('publishing helpers', () => {
  it('combines a day and a time', () => {
    const result = combineDateAndTime(new Date(2026, 11, 24), '14:05');
    expect(result).toEqual(new Date(2026, 11, 24, 14, 5));
    expect(toTimeValue(result)).toBe('14:05');
  });

  it('suggests tomorrow at 9:00', () => {
    expect(defaultScheduleTime(now)).toEqual(new Date(2026, 11, 20, 9, 0));
  });

  it('rounds "later today" to a whole hour', () => {
    expect(nextWholeHour(now)).toEqual(new Date(2026, 11, 19, 12, 0));
  });

  it('accepts only times at least a minute ahead', () => {
    expect(isValidScheduleTime(new Date(2026, 11, 19, 10, 29), now)).toBe(false);
    expect(isValidScheduleTime(new Date(2026, 11, 19, 10, 30, 30), now)).toBe(false);
    expect(isValidScheduleTime(new Date(2026, 11, 19, 10, 32), now)).toBe(true);
    expect(isValidScheduleTime(new Date(Number.NaN), now)).toBe(false);
  });

  it('formats publish times relative to today', () => {
    expect(formatPublishTime(new Date(2026, 11, 19, 15, 0), now)).toMatch(/^today at /);
    expect(formatPublishTime(new Date(2026, 11, 20, 9, 0), now)).toMatch(/^tomorrow at /);
    expect(formatPublishTime(new Date(2026, 11, 24, 9, 0), now)).toMatch(/^Dec 24 at /);
    expect(formatPublishTime(new Date(2027, 0, 3, 9, 0), now)).toMatch(/^Jan 3, 2027 at /);
  });
});
