import { addDays, addHours, format, isSameDay, isSameYear, startOfHour } from 'date-fns';

/** The earliest a schedule may be set, so the publish job (once a minute) has time. */
export const MIN_SCHEDULE_LEAD_MS = 60 * 1000;

/** Splits a date into the day and the "HH:mm" time a time input shows. */
export const toTimeValue = (date: Date): string => format(date, 'HH:mm');

/** Puts a picked day and an "HH:mm" time together, in the browser's time zone. */
export const combineDateAndTime = (day: Date, time: string): Date => {
  const [hours, minutes] = time.split(':').map(Number);
  const result = new Date(day);
  result.setHours(hours || 0, minutes || 0, 0, 0);
  return result;
};

/** A sensible first suggestion: tomorrow at 9:00, a common time to post. */
export const defaultScheduleTime = (now: Date = new Date()): Date => {
  const tomorrow = addDays(now, 1);
  tomorrow.setHours(9, 0, 0, 0);
  return tomorrow;
};

/** The next whole hour at least an hour away, for "later today". */
export const nextWholeHour = (now: Date = new Date()): Date => startOfHour(addHours(now, 2));

/** True when the time is far enough ahead to be scheduled. */
export const isValidScheduleTime = (date: Date, now: Date = new Date()): boolean =>
  !Number.isNaN(date.getTime()) && date.getTime() - now.getTime() >= MIN_SCHEDULE_LEAD_MS;

/**
 * Short, human publish time: "today at 9:00 AM", "tomorrow at 9:00 AM",
 * "Dec 24 at 9:00 AM", or with the year when it is not this year.
 */
export const formatPublishTime = (iso: string | Date, now: Date = new Date()): string => {
  const date = new Date(iso);
  const time = format(date, 'p');
  if (isSameDay(date, now)) return `today at ${time}`;
  if (isSameDay(date, addDays(now, 1))) return `tomorrow at ${time}`;
  return `${format(date, isSameYear(date, now) ? 'MMM d' : 'MMM d, yyyy')} at ${time}`;
};

/** The browser's time zone name, shown next to the time picker ("Africa/Cairo"). */
export const localTimeZone = (): string =>
  Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'your time zone';
