import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { getTaskFormErrors, toApiDueDate, toApiTaskStatus } from './taskUtils';

const apiError = (status: number, data: unknown) =>
  new AxiosError('failed', String(status), undefined, undefined, {
    status,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
    data
  });

describe('toApiTaskStatus', () => {
  it('maps board columns to API statuses', () => {
    expect(toApiTaskStatus('to-do')).toBe('TO_DO');
    expect(toApiTaskStatus('in-progress')).toBe('IN_PROGRESS');
    expect(toApiTaskStatus('done')).toBe('DONE');
    expect(toApiTaskStatus('unknown')).toBe('TO_DO');
  });
});

describe('toApiDueDate', () => {
  it('keeps the picked calendar day', () => {
    expect(toApiDueDate(new Date(2026, 11, 24, 23, 30))).toBe('2026-12-24T00:00:00.000Z');
  });
});

describe('getTaskFormErrors', () => {
  it('puts validation messages under their fields', () => {
    const errors = getTaskFormErrors(
      apiError(400, {
        message: ['Task title is required', 'Due date must be a valid date', 'Something else'],
        statusCode: 400
      })
    );
    expect(errors).toEqual([
      { field: 'title', message: 'Task title is required' },
      { field: 'dueDate', message: 'Due date must be a valid date' },
      { field: 'root', message: 'Something else' }
    ]);
  });

  it('explains a permission error', () => {
    expect(getTaskFormErrors(apiError(403, { message: 'Forbidden' }))).toEqual([
      { field: 'root', message: "You don't have permission to add tasks to this project." }
    ]);
  });

  it('falls back to a generic message', () => {
    expect(getTaskFormErrors(apiError(500, {}))[0].field).toBe('root');
    expect(getTaskFormErrors(new Error('offline'))[0].message).toMatch(/reach the server/);
  });
});
