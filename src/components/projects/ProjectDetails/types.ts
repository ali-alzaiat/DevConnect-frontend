import { TaskType } from '../TaskTypeTag/constants';
import { TaskPriority } from '../TaskPriorityTag/constants';

export type Task = {
  id: number;
  title: string;
  /** Key of the board column the card is in (the column id as a string) */
  status: string;
  dueDate: string;
  assignee: { id: number; name: string };
  /** Not stored by the API yet: only tasks added on this board have one. */
  type?: TaskType;
  priority?: TaskPriority;
  /** Ids of the project labels on the task */
  labelIds?: number[];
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

/** Who a filtered board shows: an assignee id, or "none" for unassigned */
export type AssigneeFilter = number | 'none';

/** The board's filters. Null means "any". */
export type BoardFilters = {
  assignee: AssigneeFilter | null;
  label: number | null;
  priority: TaskPriority | null;
};
