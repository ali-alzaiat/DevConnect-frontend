import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Task as ApiTask } from '@/api/model';
import { getGetProjectByIdQueryKey } from '@/api/generated/projects/projects';
import { useMoveTask } from '@/hooks/api/useMoveTask';
import { Task as LocalTask } from './types';
import { TaskList } from './TaskList';
import { getTaskColumnPosition, groupTasks, toApiTaskStatus } from '@/lib/projectUtils';

const mapApiStatusToLocal = (status: string): string => {
  const statusMap: Record<string, string> = {
    TO_DO: 'to-do',
    IN_PROGRESS: 'in-progress',
    DONE: 'done'
  };
  return statusMap[status] ?? status?.toLowerCase()?.replace(/_/g, '-') ?? 'to-do';
};

const mapApiTaskToLocal = (task: ApiTask, index: number): LocalTask => ({
  id: task.id,
  title: task.title,
  status: mapApiStatusToLocal(task.status),
  dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
  assignee: { id: 0, name: 'Unassigned' },
  order: task.order ?? index
});

interface ProjectDetailsContentProps {
  projectId: number;
  tasks: ApiTask[];
}

const ProjectDetailsContent = ({ projectId, tasks: apiTasks }: ProjectDetailsContentProps) => {
  const [boardTasks, setBoardTasks] = useState<LocalTask[]>(() => apiTasks.map(mapApiTaskToLocal));
  const queryClient = useQueryClient();
  const { mutate: moveTask } = useMoveTask();

  // The latest board and the board as it was when the current drag began
  const boardRef = useRef(boardTasks);
  const beforeDragRef = useRef<LocalTask[] | null>(null);
  useLayoutEffect(() => {
    boardRef.current = boardTasks;
  }, [boardTasks]);

  // Tasks the API knows about. Tasks added on this board only live on screen.
  const savedIds = useMemo(() => new Set(apiTasks.map((t) => t.id)), [apiTasks]);
  const isSaved = useCallback((task: LocalTask) => savedIds.has(task.id), [savedIds]);

  const handleDragStart = useCallback(() => {
    beforeDragRef.current = boardRef.current;
  }, []);

  const saveMove = useCallback(
    (taskId: number, before: LocalTask[]) => {
      const from = getTaskColumnPosition(before, taskId, isSaved);
      const to = getTaskColumnPosition(boardRef.current, taskId, isSaved);
      if (!from || !to || (from.status === to.status && from.index === to.index)) return;

      moveTask(
        { projectId, taskId, data: { status: toApiTaskStatus(to.status), index: to.index } },
        {
          onError: () => {
            setBoardTasks(before);
            toast.error("Couldn't save that move", {
              description:
                'The card went back to where it was. Check your connection and try again.'
            });
            void queryClient.invalidateQueries({ queryKey: getGetProjectByIdQueryKey(projectId) });
          }
        }
      );
    },
    [isSaved, moveTask, projectId, queryClient]
  );

  const handleDragEnd = useCallback(
    (taskId: number) => {
      const before = beforeDragRef.current;
      beforeDragRef.current = null;
      if (!before || !savedIds.has(taskId)) return;
      // react-dnd calls this right after the drop handlers, before React has
      // rendered the card's last move, so read the board once it has
      setTimeout(() => saveMove(taskId, before), 0);
    },
    [saveMove, savedIds]
  );

  const columnTasks = useMemo(() => groupTasks(boardTasks), [boardTasks]);

  const columnProps = {
    setBoardTasks,
    onDragStart: handleDragStart,
    onDragEnd: handleDragEnd
  };

  return (
    <div className="task-list grid snap-x grid-flow-col auto-cols-[minmax(17rem,1fr)] gap-4 overflow-x-auto pb-2 [&>*]:snap-start">
      <TaskList
        title="To do"
        statusKey="to-do"
        className="to-do-list"
        columnTasks={columnTasks['to-do']}
        {...columnProps}
      />
      <TaskList
        title="In progress"
        statusKey="in-progress"
        className="in-progress-list"
        columnTasks={columnTasks['in-progress']}
        {...columnProps}
      />
      <TaskList
        title="Done"
        statusKey="done"
        className="done-list"
        columnTasks={columnTasks['done']}
        {...columnProps}
      />
    </div>
  );
};

export default ProjectDetailsContent;
