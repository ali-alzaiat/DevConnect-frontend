import { ItemTypes } from '@/constants';
import { useCallback } from 'react';
import { useDrop } from 'react-dnd';
import { Task, TaskDragItem, TaskFormData } from './types';
import { increseCount } from './initialTasks';
import { TaskItem } from './TaskItem';
import { NewTaskButton } from './NewTaskButton';
import { cn } from '@/lib/utils';
import { Label, TaskStatusEnum } from '@/api/model';
import { categoryTone } from '../BoardColumns/constants';

export const TaskList = ({
  title,
  statusKey,
  category,
  columnTasks,
  isVisible = () => true,
  labelsById,
  menu,
  canEdit = false,
  onLabelsChange,
  onManageLabels,
  setBoardTasks,
  onDragStart,
  onDragEnd
}: {
  title: string;
  /** The column's key on the board (its id as a string) */
  statusKey: string;
  /** The status the column's tasks count as */
  category: string;
  /** Every task in the column, shown or not, in any order */
  columnTasks: Task[];
  /** Which tasks the board filters let through */
  isVisible?: (task: Task) => boolean;
  labelsById?: Map<number, Label>;
  /** The column options menu, for people who can edit the board */
  menu?: React.ReactNode;
  canEdit?: boolean;
  onLabelsChange?: (taskId: number, labelIds: number[]) => void;
  onManageLabels?: () => void;
  setBoardTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  /** Called when a card starts being dragged. */
  onDragStart: () => void;
  /** Called with the card's id when a drag ends, dropped or not. */
  onDragEnd: (taskId: number) => void;
}) => {
  const isDone = category === TaskStatusEnum.DONE;
  const handleAddTask = (newTaskData: TaskFormData, status: string) => {
    const d = newTaskData.dueDate;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const lastTask = columnTasks.sort((a, b) => b.order - a.order)[0];
    const newTask: Task = {
      id: increseCount(),
      title: newTaskData.title,
      status: status,
      dueDate: `${year}-${month}-${day}`, // Format as YYYY-MM-DD
      type: newTaskData.type,
      priority: newTaskData.priority,
      assignee: { id: 1, name: 'Unassigned' }, // Defaulting for now
      order: lastTask ? lastTask.order + 1 : 1
    };
    setBoardTasks((prev) => [...prev, newTask]);
  };

  const moveCard = useCallback(
    (
      dragId: number,
      dragOrder: number,
      hoverOrder: number,
      dragStatus: string,
      hoverStatus: string
    ) => {
      setBoardTasks((prevTasks) => {
        return prevTasks.map((task) => {
          if (task.id === dragId) {
            return { ...task, order: hoverOrder, status: hoverStatus };
          }

          const isSameColumn = dragStatus === hoverStatus;

          if (isSameColumn) {
            if (
              task.status === dragStatus &&
              dragOrder < hoverOrder &&
              task.order > dragOrder &&
              task.order <= hoverOrder
            ) {
              return { ...task, order: task.order - 1 };
            }

            if (
              task.status === dragStatus &&
              dragOrder > hoverOrder &&
              task.order < dragOrder &&
              task.order >= hoverOrder
            ) {
              return { ...task, order: task.order + 1 };
            }
          } else {
            if (task.status === dragStatus && task.order > dragOrder) {
              return { ...task, order: task.order - 1 };
            }

            if (task.status === hoverStatus && task.order >= hoverOrder) {
              return { ...task, order: task.order + 1 };
            }
          }
          return task;
        });
      });
    },
    [setBoardTasks]
  );

  // A card dragged over the column itself, not over one of its cards (for
  // example an empty column), goes to the end of the column. Done on drop
  // too, in case the drop lands before the last hover.
  const [{ isOver }, drop] = useDrop<TaskDragItem, void, { isOver: boolean }>(() => {
    const moveToEnd = (item: TaskDragItem) => {
      if (item.status === statusKey) return;
      const lastOrder = Math.max(-1, ...columnTasks.map((t) => t.order));
      moveCard(item.id, item.order, lastOrder + 1, item.status, statusKey);
      item.order = lastOrder + 1;
      item.status = statusKey;
    };
    return {
      accept: ItemTypes.TASK,
      hover: (item, monitor) => {
        if (monitor.isOver({ shallow: true })) moveToEnd(item);
      },
      drop: (item, monitor) => {
        if (!monitor.didDrop()) moveToEnd(item);
      },
      collect: (monitor) => ({
        isOver: monitor.isOver()
      })
    };
  }, [columnTasks, moveCard, statusKey]);

  const renderTaskItem = useCallback(
    (task: Task) => {
      return (
        <TaskItem
          key={task.id}
          task={task}
          isDone={isDone}
          labelsById={labelsById}
          canEdit={canEdit}
          onLabelsChange={onLabelsChange}
          onManageLabels={onManageLabels}
          moveCard={moveCard}
          onDragStart={onDragStart}
          onDragEnd={onDragEnd}
        />
      );
    },
    [isDone, labelsById, canEdit, onLabelsChange, onManageLabels, moveCard, onDragStart, onDragEnd]
  );

  const setNodeRef = useCallback(
    (node: HTMLElement | null) => {
      drop(node);
    },
    [drop]
  );

  const shownTasks = columnTasks.filter(isVisible).sort((a, b) => a.order - b.order);
  const filtered = shownTasks.length !== columnTasks.length;

  return (
    <section
      ref={setNodeRef}
      aria-label={title}
      className={cn(
        'flex min-h-48 flex-col rounded-xl border border-transparent bg-muted/70 p-2 transition-colors',
        isOver && 'border-primary/40 bg-primary/5'
      )}
    >
      <div className="flex items-center gap-2 px-2 pt-1.5 pb-3">
        <h2 className="flex min-w-0 items-center gap-2 text-sm font-semibold">
          <span
            aria-hidden="true"
            className={cn('size-2 shrink-0 rounded-full', categoryTone(category))}
          />
          <span className="truncate">{title}</span>
        </h2>
        <span
          className="ml-auto rounded-full bg-background px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground"
          aria-label={
            filtered
              ? `${shownTasks.length} of ${columnTasks.length} tasks shown`
              : `${columnTasks.length} tasks`
          }
        >
          {filtered ? `${shownTasks.length}/${columnTasks.length}` : columnTasks.length}
        </span>
        {menu}
      </div>
      <div className="flex-1">{shownTasks.map(renderTaskItem)}</div>
      <NewTaskButton statusKey={statusKey} onAddTask={handleAddTask} />
    </section>
  );
};
