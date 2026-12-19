import { TaskType } from '../TaskTypeTag/constants';
import { TaskPriority } from '../TaskPriorityTag/constants';

export type Task = {
  id: number;
  title: string;
  status: string;
  dueDate: string;
  assignee: { id: number; name: string };
  /** Not stored by the API yet: only tasks added on this board have one. */
  type?: TaskType;
  /** Not stored by the API yet: only tasks added on this board have one. */
  priority?: TaskPriority;
  order: number;
};

export type TaskFormData = {
  title: string;
  priority: TaskPriority;
  type: TaskType;
  dueDate: Date;
};

export type TaskDragItem = {
  id: number;
  order: number;
  status: string;
};
