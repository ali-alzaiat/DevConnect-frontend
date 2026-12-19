import { TaskStatusEnum } from '@/api/model';

/** What each column category is called, and its dot color on the board */
export const CATEGORY_OPTIONS: { value: TaskStatusEnum; label: string; tone: string }[] = [
  { value: TaskStatusEnum.TO_DO, label: 'To do', tone: 'bg-todo' },
  { value: TaskStatusEnum.IN_PROGRESS, label: 'In progress', tone: 'bg-doing' },
  { value: TaskStatusEnum.DONE, label: 'Done', tone: 'bg-done' }
];

export const categoryTone = (category: string) =>
  CATEGORY_OPTIONS.find((o) => o.value === category)?.tone ?? 'bg-todo';

export const MAX_COLUMN_NAME = 50;
