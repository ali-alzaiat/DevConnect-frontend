import {
  getGetAllProjectsQueryKey,
  getGetProjectByIdQueryKey,
  getGetProjectRepositoryQueryKey,
  useUpdateProject
} from '@/api/generated/projects/projects';
import { useQueryClient } from '@tanstack/react-query';

/**
 * Links, changes or unlinks (repoUrl: null) a project's GitHub repository,
 * then refreshes the project and its GitHub details.
 */
export const useLinkProjectRepo = (projectId: number) => {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending } = useUpdateProject({
    mutation: {
      onSuccess: (project) => {
        queryClient.setQueryData(getGetProjectByIdQueryKey(projectId), (previous) =>
          previous ? { ...previous, repoUrl: project.repoUrl ?? null } : previous
        );
        void queryClient.invalidateQueries({ queryKey: getGetProjectByIdQueryKey(projectId) });
        void queryClient.invalidateQueries({
          queryKey: getGetProjectRepositoryQueryKey(projectId)
        });
        void queryClient.invalidateQueries({ queryKey: getGetAllProjectsQueryKey({}) });
      }
    }
  });

  return {
    linkRepo: (repoUrl: string | null) => mutateAsync({ id: projectId, data: { repoUrl } }),
    isPending
  };
};
