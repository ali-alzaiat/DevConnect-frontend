import { describe, it, expect } from 'vitest';
import { countTaskStatuses, getTaskColumnPosition, groupTasksByColumn } from './projectUtils';
import { Task } from '@/components/projects/ProjectDetails/types';

const mockTasks: Task[] = [
  {
    id: 1,
    title: 'T1',
    status: 'to-do',
    dueDate: '2024-01-01',
    assignee: { id: 1, name: 'A' },
    type: 'FEATURE' as Task['type'],
    priority: 'HIGH' as Task['priority'],
    order: 0
  },
  {
    id: 2,
    title: 'T2',
    status: 'in-progress',
    dueDate: '2024-01-01',
    assignee: { id: 1, name: 'A' },
    type: 'BUG' as Task['type'],
    priority: 'MEDIUM' as Task['priority'],
    order: 0
  },
  {
    id: 3,
    title: 'T3',
    status: 'done',
    dueDate: '2024-01-01',
    assignee: { id: 1, name: 'A' },
    type: 'DOCS' as Task['type'],
    priority: 'LOW' as Task['priority'],
    order: 0
  }
];

describe('groupTasksByColumn', () => {
  it('groups tasks by column key', () => {
    const grouped = groupTasksByColumn(
      mockTasks.map((t, i) => ({ ...t, status: i < 2 ? '7' : '9' })),
      ['7', '8', '9']
    );
    expect(grouped['7'].map((t) => t.id)).toEqual([1, 2]);
    expect(grouped['8']).toEqual([]);
    expect(grouped['9'].map((t) => t.id)).toEqual([3]);
  });

  it('leaves out tasks of unknown columns', () => {
    expect(groupTasksByColumn(mockTasks, ['1'])).toEqual({ '1': [] });
  });
});

describe('countTaskStatuses', () => {
  it('counts tasks by API status', () => {
    expect(
      countTaskStatuses([
        { status: 'TO_DO' },
        { status: 'IN_PROGRESS' },
        { status: 'DONE' },
        { status: 'DONE' },
        { status: 'SOMETHING_ELSE' }
      ])
    ).toEqual({ todo: 2, doing: 1, done: 2, total: 5 });
    expect(countTaskStatuses()).toEqual({ todo: 0, doing: 0, done: 0, total: 0 });
  });
});

describe('getTaskColumnPosition', () => {
  const task = (id: number, status: string, order: number): Task => ({
    id,
    title: `T${id}`,
    status,
    dueDate: '',
    assignee: { id: 0, name: 'Unassigned' },
    order
  });
  const board = [task(1, 'to-do', 5), task(2, 'to-do', 1), task(3, 'done', 0), task(4, 'to-do', 3)];

  it('returns the column and the place in it, by order', () => {
    expect(getTaskColumnPosition(board, 1)).toEqual({ status: 'to-do', index: 2 });
    expect(getTaskColumnPosition(board, 3)).toEqual({ status: 'done', index: 0 });
  });

  it('skips tasks the filter rejects', () => {
    expect(getTaskColumnPosition(board, 1, (t) => t.id !== 4)).toEqual({
      status: 'to-do',
      index: 1
    });
  });

  it('returns null for a task that is not on the board', () => {
    expect(getTaskColumnPosition(board, 99)).toBeNull();
  });
});
