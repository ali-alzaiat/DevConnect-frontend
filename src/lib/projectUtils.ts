import { Task } from '@/components/projects/ProjectDetails/types';

/** The board's tasks per column key, with an empty list for empty columns. */
export const groupTasksByColumn = (tasks: Task[], columnKeys: string[]) => {
  const groups: Record<string, Task[]> = Object.fromEntries(columnKeys.map((key) => [key, []]));
  for (const task of tasks) groups[task.status]?.push(task);
  return groups;
};

/** A board column's key for a column id: the board keys columns by string. */
export const columnKey = (columnId: number) => String(columnId);

export type TaskStatusCounts = { todo: number; doing: number; done: number; total: number };

/**
 * Counts a project's tasks by the status the API sends (TO_DO, IN_PROGRESS,
 * DONE). Unknown statuses count as to do.
 */
export const countTaskStatuses = (tasks: { status: string }[] = []): TaskStatusCounts => {
  const counts = { todo: 0, doing: 0, done: 0, total: tasks.length };
  for (const task of tasks) {
    if (task.status === 'DONE') counts.done++;
    else if (task.status === 'IN_PROGRESS') counts.doing++;
    else counts.todo++;
  }
  return counts;
};

export type TaskColumnPosition = { status: string; index: number };

/**
 * Where a task sits on the board: its column and its 0-based place in that
 * column, counting only the tasks `counts` accepts (by default all of them).
 * Returns null when the task isn't on the board.
 */
export const getTaskColumnPosition = (
  tasks: Task[],
  taskId: number,
  counts: (task: Task) => boolean = () => true
): TaskColumnPosition | null => {
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return null;
  const index = tasks
    .filter((t) => t.status === task.status && (t.id === taskId || counts(t)))
    .sort((a, b) => a.order - b.order)
    .findIndex((t) => t.id === taskId);
  return { status: task.status, index };
};
