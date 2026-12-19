import axios from 'axios';
import { Priority, Task as ApiTask, TaskStatus, TaskType as ApiTaskType } from '@/api/model';
import { Task as LocalTask, TaskFormData } from '@/components/projects/ProjectDetails/types';
import { TaskPriority } from '@/components/projects/TaskPriorityTag/constants';
import { TaskType } from '@/components/projects/TaskTypeTag/constants';

/** Board column keys ('to-do') to the status the API stores ('TO_DO'). */
export const toApiTaskStatus = (statusKey: string): TaskStatus => {
  const statusMap: Record<string, TaskStatus> = {
    'to-do': TaskStatus.TO_DO,
    'in-progress': TaskStatus.IN_PROGRESS,
    done: TaskStatus.DONE
  };
  return statusMap[statusKey] ?? TaskStatus.TO_DO;
};

/** Formats a picked calendar day as YYYY-MM-DD, in the user's time zone. */
export const toDateKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Sends the picked day as midnight UTC, so the board (which reads the date
 * part of the ISO string) shows the same day the user picked.
 */
export const toApiDueDate = (date: Date): string => `${toDateKey(date)}T00:00:00.000Z`;

/** Board priority ('high') to the priority the API stores ('HIGH'). */
export const toApiPriority = (priority: TaskPriority): Priority =>
  priority.toUpperCase() as Priority;

/** Board type ('bug') to the type the API stores ('BUG'). */
export const toApiTaskType = (type: TaskType): ApiTaskType => type.toUpperCase() as ApiTaskType;

const localPriorities = Object.values(TaskPriority) as string[];
const localTypes = Object.values(TaskType) as string[];

/** API priority to the board's; tasks saved before priorities existed show as Medium. */
export const fromApiPriority = (priority?: Priority): TaskPriority => {
  const value = priority?.toLowerCase() ?? '';
  return localPriorities.includes(value) ? (value as TaskPriority) : TaskPriority.MEDIUM;
};

/** API type to the board's; tasks saved before types existed show as Feature. */
export const fromApiTaskType = (type?: ApiTaskType): TaskType => {
  const value = type?.toLowerCase() ?? '';
  return localTypes.includes(value) ? (value as TaskType) : TaskType.FEATURE;
};

export const UNASSIGNED = { id: 0, name: 'Unassigned' };

const statusKeys: Record<string, string> = {
  TO_DO: 'to-do',
  IN_PROGRESS: 'in-progress',
  DONE: 'done'
};

/** API status ('IN_PROGRESS') to the board column key ('in-progress'). */
export const fromApiTaskStatus = (status: string): string =>
  statusKeys[status] ?? status?.toLowerCase()?.replace(/_/g, '-') ?? 'to-do';

/** A task from the API as a card on the board, at the given position. */
export const mapApiTaskToLocal = (task: ApiTask, order: number): LocalTask => ({
  id: task.id,
  title: task.title,
  status: fromApiTaskStatus(task.status),
  dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
  priority: fromApiPriority(task.priority),
  type: fromApiTaskType(task.type),
  assignee: task.assignee ?? UNASSIGNED,
  order
});

export type TaskFormError = {
  field: keyof TaskFormData | 'root';
  message: string;
};

const fieldPrefixes: [string, keyof TaskFormData][] = [
  ['task title', 'title'],
  ['title', 'title'],
  ['due date', 'dueDate'],
  ['duedate', 'dueDate'],
  ['priority', 'priority'],
  ['type', 'type'],
  ['assignee', 'assigneeId']
];

const fieldForMessage = (message: string): TaskFormError['field'] => {
  const lower = message.toLowerCase();
  return fieldPrefixes.find(([prefix]) => lower.startsWith(prefix))?.[1] ?? 'root';
};

/**
 * Turns a failed create-task request into form errors: validation messages
 * from the API go under their field, anything else shows above the buttons.
 */
export const getTaskFormErrors = (error: unknown): TaskFormError[] => {
  if (!axios.isAxiosError(error) || !error.response) {
    return [
      { field: 'root', message: "Couldn't reach the server. Check your connection and try again." }
    ];
  }

  const { status, data } = error.response;
  if (status === 403) {
    return [{ field: 'root', message: "You don't have permission to add tasks to this project." }];
  }
  if (status === 404) {
    return [{ field: 'root', message: 'This project no longer exists.' }];
  }

  const raw: unknown = data?.message;
  const messages = Array.isArray(raw) ? raw : typeof raw === 'string' ? [raw] : [];
  if (status === 400 && messages.length > 0) {
    return messages.map((message: string) => ({ field: fieldForMessage(message), message }));
  }

  return [{ field: 'root', message: "Couldn't save the task. Try again." }];
};
