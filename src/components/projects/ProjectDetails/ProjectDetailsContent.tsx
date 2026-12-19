import { useCallback, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Task as ApiTask, ProjectResponseDto } from '@/api/model';
import {
  getGetAllProjectsQueryKey,
  getGetProjectByIdQueryKey,
  useCreateTask,
  useGetProjectMembers
} from '@/api/generated/projects/projects';
import { Task as LocalTask, TaskFormData } from './types';
import { TaskList } from './TaskList';
import { groupTasks } from '@/lib/projectUtils';
import {
  mapApiTaskToLocal,
  toApiDueDate,
  toApiPriority,
  toApiTaskStatus,
  toApiTaskType
} from '@/lib/taskUtils';

interface ProjectDetailsContentProps {
  projectId: number;
  tasks: ApiTask[];
  /** Whether the user may add tasks (owner, EDIT access or admin). */
  canEdit?: boolean;
}

const ProjectDetailsContent = ({
  projectId,
  tasks: apiTasks,
  canEdit = true
}: ProjectDetailsContentProps) => {
  const [boardTasks, setBoardTasks] = useState<LocalTask[]>(() => apiTasks.map(mapApiTaskToLocal));
  const queryClient = useQueryClient();
  const { mutateAsync: createTask } = useCreateTask();
  // Only people who can add tasks need the assignee list
  const { data: members = [] } = useGetProjectMembers(projectId, {
    query: { enabled: canEdit, staleTime: 60_000 }
  });

  const columnTasks = useMemo(() => groupTasks(boardTasks), [boardTasks]);

  /** Saves the task, then adds it to the bottom of its column. Throws on API errors. */
  const handleAddTask = useCallback(
    async (data: TaskFormData, statusKey: string) => {
      const saved = await createTask({
        projectId,
        data: {
          title: data.title,
          dueDate: toApiDueDate(data.dueDate),
          status: toApiTaskStatus(statusKey),
          priority: toApiPriority(data.priority),
          type: toApiTaskType(data.type),
          assigneeId: data.assigneeId
        }
      });

      setBoardTasks((prev) => {
        const lastOrder = Math.max(
          0,
          ...prev.filter((t) => t.status === statusKey).map((t) => t.order)
        );
        return [...prev, mapApiTaskToLocal(saved, lastOrder + 1)];
      });

      // Put the saved task in the cached project right away, so the board can
      // move it before the refetch finishes, then refresh in the background
      const projectKey = getGetProjectByIdQueryKey(projectId);
      queryClient.setQueryData<ProjectResponseDto>(projectKey, (project) =>
        project ? { ...project, tasks: [...(project.tasks ?? []), saved] } : project
      );
      void queryClient.invalidateQueries({ queryKey: projectKey });
      void queryClient.invalidateQueries({ queryKey: getGetAllProjectsQueryKey() });
    },
    [createTask, projectId, queryClient]
  );

  return (
    <div className="task-list grid snap-x grid-flow-col auto-cols-[minmax(17rem,1fr)] gap-4 overflow-x-auto pb-2 [&>*]:snap-start">
      <TaskList
        title="To do"
        statusKey="to-do"
        className="to-do-list"
        columnTasks={columnTasks['to-do']}
        setBoardTasks={setBoardTasks}
        onAddTask={canEdit ? handleAddTask : undefined}
        members={members}
      />
      <TaskList
        title="In progress"
        statusKey="in-progress"
        className="in-progress-list"
        columnTasks={columnTasks['in-progress']}
        setBoardTasks={setBoardTasks}
        onAddTask={canEdit ? handleAddTask : undefined}
        members={members}
      />
      <TaskList
        title="Done"
        statusKey="done"
        className="done-list"
        columnTasks={columnTasks['done']}
        setBoardTasks={setBoardTasks}
        onAddTask={canEdit ? handleAddTask : undefined}
        members={members}
      />
    </div>
  );
};

export default ProjectDetailsContent;
