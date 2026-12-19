import { BoardFilters, Task } from '@/components/projects/ProjectDetails/types';
import { TaskPriority } from '@/components/projects/TaskPriorityTag/constants';

export const NO_FILTERS: BoardFilters = { assignee: null, label: null, priority: null };

const PRIORITIES = Object.values(TaskPriority) as string[];

const toId = (value: string | null): number | null => {
  const id = Number(value);
  return value && Number.isInteger(id) && id > 0 ? id : null;
};

/** Reads the board filters from the page address (?assignee=3&label=5&priority=high). */
export const readBoardFilters = (params: URLSearchParams): BoardFilters => {
  const assignee = params.get('assignee');
  const priority = params.get('priority');
  return {
    assignee: assignee === 'none' ? 'none' : toId(assignee),
    label: toId(params.get('label')),
    priority: priority && PRIORITIES.includes(priority) ? (priority as TaskPriority) : null
  };
};

/** Writes the filters into a copy of `params`, leaving other parameters alone. */
export const writeBoardFilters = (
  params: URLSearchParams,
  filters: BoardFilters
): URLSearchParams => {
  const next = new URLSearchParams(params);
  const set = (key: string, value: string | number | null) =>
    value === null ? next.delete(key) : next.set(key, String(value));
  set('assignee', filters.assignee);
  set('label', filters.label);
  set('priority', filters.priority);
  return next;
};

export const countActiveFilters = (filters: BoardFilters) =>
  Object.values(filters).filter((value) => value !== null).length;

/** True when the task passes every filter that is set. */
export const matchesBoardFilters = (task: Task, filters: BoardFilters): boolean => {
  if (filters.assignee === 'none' && task.assignee.id > 0) return false;
  if (typeof filters.assignee === 'number' && task.assignee.id !== filters.assignee) return false;
  if (filters.label !== null && !task.labelIds?.includes(filters.label)) return false;
  if (filters.priority !== null && task.priority !== filters.priority) return false;
  return true;
};

/** The people tasks on the board are assigned to, by name, without repeats. */
export const listAssignees = (tasks: Task[]) => {
  const byId = new Map<number, string>();
  for (const task of tasks) {
    if (task.assignee.id > 0) byId.set(task.assignee.id, task.assignee.name);
  }
  return [...byId].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name));
};
