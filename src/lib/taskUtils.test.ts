import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import {
  fromApiPriority,
  fromApiTaskType,
  getTaskFormErrors,
  mapApiTaskToLocal,
  toApiDueDate,
  toApiPriority,
  toApiTaskStatus,
  toApiTaskType
} from './taskUtils';
import { TaskPriority } from '@/components/projects/TaskPriorityTag/constants';
import { TaskType } from '@/components/projects/TaskTypeTag/constants';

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
  it('puts an assignee error under the assignee field', () => {
    expect(
      getTaskFormErrors(apiError(400, { message: ['Assignee must be a member of this project'] }))
    ).toEqual([{ field: 'assigneeId', message: 'Assignee must be a member of this project' }]);
  });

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

describe('priority and type', () => {
  it('round-trips between the board and the API', () => {
    expect(toApiPriority(TaskPriority.HIGH)).toBe('HIGH');
    expect(toApiTaskType(TaskType.CHORE)).toBe('CHORE');
    expect(fromApiPriority('LOW')).toBe(TaskPriority.LOW);
    expect(fromApiTaskType('BUG')).toBe(TaskType.BUG);
  });

  it('falls back to Medium and Feature for tasks saved without them', () => {
    expect(fromApiPriority(undefined)).toBe(TaskPriority.MEDIUM);
    expect(fromApiTaskType(undefined)).toBe(TaskType.FEATURE);
  });
});

describe('mapApiTaskToLocal', () => {
  const apiTask = {
    id: 4,
    title: 'Fix login redirect',
    description: '',
    dueDate: '2026-12-24T00:00:00.000Z',
    status: 'IN_PROGRESS',
    priority: 'HIGH' as const,
    type: 'BUG' as const,
    assignee: { id: 2, name: 'Mona Adel' }
  };

  it('uses the real priority, type and assignee', () => {
    expect(mapApiTaskToLocal(apiTask, 3)).toEqual({
      id: 4,
      title: 'Fix login redirect',
      status: 'in-progress',
      dueDate: '2026-12-24',
      priority: TaskPriority.HIGH,
      type: TaskType.BUG,
      assignee: { id: 2, name: 'Mona Adel' },
      order: 3
    });
  });

  it('shows a task without an assignee as unassigned', () => {
    expect(mapApiTaskToLocal({ ...apiTask, assignee: null }, 0).assignee).toEqual({
      id: 0,
      name: 'Unassigned'
    });
  });
});
