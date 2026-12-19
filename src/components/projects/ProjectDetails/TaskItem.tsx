import InitialsAvatar from '@/components/general/InitialsAvatar';
import { ItemTypes } from '@/constants';
import { cn } from '@/lib/utils';
import { CalendarIcon } from 'lucide-react';
import { useCallback, useRef } from 'react';
import { useDrop, useDrag } from 'react-dnd';
import TaskPriorityTag from '../TaskPriorityTag/TaskPriorityTag';
import TaskTypeTag from '../TaskTypeTag/TaskTypeTag';
import { Task, TaskDragItem } from './types';
import { Label } from '@/api/model';
import LabelChip from '../LabelChip/LabelChip';
import TaskLabelsMenu from '../BoardLabels/TaskLabelsMenu';
import { Identifier, XYCoord } from 'dnd-core';

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/** "2026-12-24" as "24 Dec". */
const formatDue = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });

export const TaskItem = ({
  task,
  isDone = false,
  labelsById,
  canEdit = false,
  onLabelsChange,
  onManageLabels,
  moveCard,
  onDragStart,
  onDragEnd
}: {
  task: Task;
  /** The card is in a column that counts as done, so it is never overdue */
  isDone?: boolean;
  /** The project's labels, to show the card's label names and colors */
  labelsById?: Map<number, Label>;
  /** Shows the label menu on the card */
  canEdit?: boolean;
  onLabelsChange?: (taskId: number, labelIds: number[]) => void;
  onManageLabels?: () => void;
  /** Called when this card starts being dragged. */
  onDragStart?: () => void;
  /** Called with this card's id when its drag ends, dropped or not. */
  onDragEnd?: (taskId: number) => void;
  moveCard: (
    dragId: number,
    dragIndex: number,
    hoverIndex: number,
    statusContext: string,
    newStatus: string
  ) => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const [{ handlerId }, drop] = useDrop<TaskDragItem, void, { handlerId: Identifier | null }>({
    accept: ItemTypes.TASK,
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId()
      };
    },
    hover(item: TaskDragItem, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.order;
      const dragStatus = item.status;
      const hoverIndex = task.order;
      const hoverStatus = task.status;

      if (dragIndex === hoverIndex && dragStatus === hoverStatus) {
        return;
      }

      // Determine rectangle on screen
      const hoverBoundingRect = ref.current?.getBoundingClientRect();

      // Get vertical middle
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;

      // Determine mouse position
      const clientOffset = monitor.getClientOffset();

      // Get pixels to the top
      const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;

      // Only perform the move when the mouse has crossed half of the items height
      // When dragging downwards, only move when the cursor is below 50%
      // When dragging upwards, only move when the cursor is above 50%

      if (dragStatus == hoverStatus) {
        // Dragging downwards
        if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
          return;
        }

        // Dragging upwards
        if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
          return;
        }
      }

      moveCard(item.id, dragIndex, hoverIndex, dragStatus, hoverStatus);
      item.order = hoverIndex;
      item.status = hoverStatus;
    }
  });

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: ItemTypes.TASK,
      // Read when the drag begins, so it carries the card's current place
      item: (): TaskDragItem => {
        onDragStart?.();
        return { id: task.id, order: task.order, status: task.status };
      },
      end: (item) => onDragEnd?.(item.id),
      isDragging: (monitor) => monitor.getItem().id === task.id,
      collect: (monitor) => ({
        isDragging: monitor.isDragging()
      })
    }),
    [task.id, task.order, task.status, onDragStart, onDragEnd]
  );

  const setNodeRef = useCallback(
    (node: HTMLDivElement | null) => {
      ref.current = node;
      drag(drop(node));
    },
    [drag, drop]
  );

  const overdue = !isDone && !!task.dueDate && new Date(task.dueDate) < startOfToday();
  const taskLabels = (task.labelIds ?? [])
    .map((id) => labelsById?.get(id))
    .filter((label): label is Label => !!label);

  return (
    <div
      ref={setNodeRef}
      data-handler-id={handlerId}
      className={cn(
        'group mb-2 cursor-grab rounded-lg border bg-card p-3 shadow-xs transition-[border-color,opacity] hover:border-foreground/25 active:cursor-grabbing',
        isDragging && 'opacity-40'
      )}
    >
      <div className="flex items-start gap-2">
        <p className="flex-1 text-sm font-medium leading-snug text-pretty">{task.title}</p>
        {canEdit && labelsById && onLabelsChange && (
          <TaskLabelsMenu
            taskTitle={task.title}
            labels={[...labelsById.values()]}
            selected={task.labelIds ?? []}
            onChange={(ids) => onLabelsChange(task.id, ids)}
            onManage={() => onManageLabels?.()}
            className="-mt-0.5 -mr-1 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100 pointer-coarse:opacity-100"
          />
        )}
      </div>
      {taskLabels.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1" aria-label="Labels">
          {taskLabels.map((label) => (
            <li key={label.id} className="max-w-full">
              <LabelChip name={label.name} color={label.color} />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        {task.type && <TaskTypeTag type={task.type} />}
        {task.priority && <TaskPriorityTag priority={task.priority} />}
        <span className="ml-auto flex items-center gap-2">
          {task.dueDate && (
            <span
              className={cn(
                'flex items-center gap-1 text-xs tabular-nums',
                overdue ? 'font-medium text-destructive' : 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="size-3" aria-hidden="true" />
              {overdue && <span className="sr-only">Overdue,</span>}
              {formatDue(task.dueDate)}
            </span>
          )}
          {task.assignee.id > 0 && (
            <InitialsAvatar
              name={task.assignee.name}
              index={task.assignee.id}
              className="size-5"
              textSize="text-[9px]"
            />
          )}
        </span>
      </div>
    </div>
  );
};
