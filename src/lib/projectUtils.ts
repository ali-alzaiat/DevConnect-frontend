import { Task } from '@/components/projects/ProjectDetails/types';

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
