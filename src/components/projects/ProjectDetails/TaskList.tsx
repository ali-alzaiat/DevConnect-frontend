import { ItemTypes } from '@/constants';
import { useCallback } from 'react';
import { useDrop } from 'react-dnd';
import { Task, TaskFormData } from './types';
import { TaskItem } from './TaskItem';
import { NewTaskButton } from './NewTaskButton';
import { cn } from '@/lib/utils';
import { ProjectMemberDto } from '@/api/model';

const statusTone: Record<string, string> = {
  'to-do': 'bg-todo',
  'in-progress': 'bg-doing',
  done: 'bg-done'
};

export const TaskList = ({
  title,
  statusKey,
  className,
  columnTasks,
  setBoardTasks,
  onAddTask,
  members = []
}: {
  title: string;
  statusKey: string;
  className: string;
  columnTasks: Task[];
  setBoardTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  /** Saves a new task in this column. Leave out to hide "Add task". */
  onAddTask?: (data: TaskFormData, status: string) => Promise<void>;
  /** People the new task can be assigned to. */
  members?: ProjectMemberDto[];
}) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: ItemTypes.TASK,
    collect: (monitor) => ({
      isOver: monitor.isOver()
    })
  }));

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

  const renderTaskItem = useCallback(
    (task: Task) => {
      return <TaskItem key={task.id} task={task} moveCard={moveCard} />;
    },
    [moveCard]
  );

  const setNodeRef = useCallback(
    (node: HTMLElement | null) => {
      drop(node);
    },
    [drop]
  );

  const renderColumnTasks = useCallback(() => {
    return columnTasks.sort((a, b) => a.order - b.order).map(renderTaskItem);
  }, [columnTasks, renderTaskItem]);

  const tone = statusTone[statusKey] ?? 'bg-todo';

  return (
    <section
      ref={setNodeRef}
      aria-label={title}
      className={cn(
        className,
        'flex min-h-48 flex-col rounded-xl border border-transparent bg-muted/70 p-2 transition-colors',
        isOver && 'border-primary/40 bg-primary/5'
      )}
    >
      <h2 className="flex items-center gap-2 px-2 pt-1.5 pb-3 text-sm font-semibold">
        <span aria-hidden="true" className={cn('size-2 rounded-full', tone)} />
        {title}
        <span className="ml-auto rounded-full bg-background px-2 py-0.5 text-xs font-medium tabular-nums text-muted-foreground">
          {columnTasks.length}
        </span>
      </h2>
      <div className="flex-1">{renderColumnTasks()}</div>
      {onAddTask && <NewTaskButton statusKey={statusKey} onAddTask={onAddTask} members={members} />}
    </section>
  );
};
