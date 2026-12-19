import { Task } from '@/components/projects/ProjectDetails/types';
import { TaskStatusEnum } from '@/api/model';

export const groupTasks = (tasks: Task[]) => {
  return {
    'to-do': tasks.filter((t) => t.status === 'to-do'),
    'in-progress': tasks.filter((t) => t.status === 'in-progress'),
    done: tasks.filter((t) => t.status === 'done')
  };
};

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

const API_STATUS_BY_BOARD_STATUS: Record<string, TaskStatusEnum> = {
  'to-do': TaskStatusEnum.TO_DO,
  'in-progress': TaskStatusEnum.IN_PROGRESS,
  done: TaskStatusEnum.DONE
};

/** Board column key ("in-progress") as the API status (IN_PROGRESS). */
export const toApiTaskStatus = (status: string): TaskStatusEnum =>
  API_STATUS_BY_BOARD_STATUS[status] ?? TaskStatusEnum.TO_DO;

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
