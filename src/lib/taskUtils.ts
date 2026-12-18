import axios from 'axios';
import { TaskStatus } from '@/api/model';
import { TaskFormData } from '@/components/projects/ProjectDetails/types';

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

export type TaskFormError = {
  field: keyof TaskFormData | 'root';
  message: string;
};

const fieldPrefixes: [string, keyof TaskFormData][] = [
  ['task title', 'title'],
  ['title', 'title'],
  ['due date', 'dueDate'],
  ['duedate', 'dueDate'],
  ['priority', 'priority']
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
