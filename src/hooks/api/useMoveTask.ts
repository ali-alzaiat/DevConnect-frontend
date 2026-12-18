import { useQueryClient } from '@tanstack/react-query';
import { ProjectResponseDto } from '@/api/model';
import {
  getGetProjectByIdQueryKey,
  useMoveTask as useGeneratedMoveTask
} from '@/api/generated/projects/projects';

/**
 * Saves a kanban move (task to a column and position). On success the cached
 * project gets the task list the API returns, so the header progress and a
 * later visit show the saved board.
 */
export const useMoveTask = () => {
  const queryClient = useQueryClient();
  return useGeneratedMoveTask({
    mutation: {
      onSuccess: (tasks, { projectId }) => {
        queryClient.setQueryData<ProjectResponseDto>(
          getGetProjectByIdQueryKey(projectId),
          (project) => (project ? { ...project, tasks } : project)
        );
      }
    }
  });
};
