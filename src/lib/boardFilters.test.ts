import { describe, expect, it } from 'vitest';
import {
  countActiveFilters,
  listAssignees,
  matchesBoardFilters,
  NO_FILTERS,
  readBoardFilters,
  writeBoardFilters
} from './boardFilters';
import { Task } from '@/components/projects/ProjectDetails/types';
import { TaskPriority } from '@/components/projects/TaskPriorityTag/constants';

const task = (overrides: Partial<Task> = {}): Task => ({
  id: 1,
  title: 'T',
  status: '1',
  dueDate: '',
  assignee: { id: 0, name: 'Unassigned' },
  labelIds: [],
  order: 0,
  ...overrides
});

describe('readBoardFilters', () => {
  it('reads valid filters from the address', () => {
    expect(readBoardFilters(new URLSearchParams('assignee=3&label=5&priority=high'))).toEqual({
      assignee: 3,
      label: 5,
      priority: TaskPriority.HIGH
    });
    expect(readBoardFilters(new URLSearchParams('assignee=none')).assignee).toBe('none');
  });

  it('ignores missing or broken values', () => {
    expect(readBoardFilters(new URLSearchParams('assignee=x&label=-2&priority=urgent'))).toEqual(
      NO_FILTERS
    );
  });
});

describe('writeBoardFilters', () => {
  it('sets and clears filters without touching other parameters', () => {
    const start = new URLSearchParams('tab=board&label=9');
    const next = writeBoardFilters(start, { assignee: 'none', label: null, priority: null });
    expect(next.toString()).toBe('tab=board&assignee=none');
    expect(start.toString()).toBe('tab=board&label=9');
  });
});

describe('matchesBoardFilters', () => {
  const ali = task({
    assignee: { id: 2, name: 'Ali' },
    labelIds: [5],
    priority: TaskPriority.HIGH
  });

  it('passes everything without filters', () => {
    expect(matchesBoardFilters(ali, NO_FILTERS)).toBe(true);
  });

  it('filters by assignee, unassigned, label and priority', () => {
    expect(matchesBoardFilters(ali, { ...NO_FILTERS, assignee: 2 })).toBe(true);
    expect(matchesBoardFilters(ali, { ...NO_FILTERS, assignee: 3 })).toBe(false);
    expect(matchesBoardFilters(ali, { ...NO_FILTERS, assignee: 'none' })).toBe(false);
    expect(matchesBoardFilters(task(), { ...NO_FILTERS, assignee: 'none' })).toBe(true);
    expect(matchesBoardFilters(ali, { ...NO_FILTERS, label: 5 })).toBe(true);
    expect(matchesBoardFilters(ali, { ...NO_FILTERS, label: 6 })).toBe(false);
    expect(matchesBoardFilters(ali, { ...NO_FILTERS, priority: TaskPriority.LOW })).toBe(false);
  });

  it('needs every filter to match', () => {
    expect(matchesBoardFilters(ali, { assignee: 2, label: 5, priority: TaskPriority.LOW })).toBe(
      false
    );
  });
});

describe('countActiveFilters / listAssignees', () => {
  it('counts set filters', () => {
    expect(countActiveFilters({ assignee: null, label: 1, priority: TaskPriority.LOW })).toBe(2);
  });

  it('lists assignees once, by name', () => {
    const tasks = [
      task({ assignee: { id: 3, name: 'Sara' } }),
      task({ assignee: { id: 2, name: 'Ali' } }),
      task({ assignee: { id: 3, name: 'Sara' } }),
      task()
    ];
    expect(listAssignees(tasks)).toEqual([
      { id: 2, name: 'Ali' },
      { id: 3, name: 'Sara' }
    ]);
  });
});
