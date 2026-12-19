import { QueryClient, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { BoardResponseDto, ProjectResponseDto } from '@/api/model';
import {
  getGetProjectByIdQueryKey,
  useCreateColumn as useGeneratedCreateColumn,
  useCreateLabel as useGeneratedCreateLabel,
  useDeleteColumn as useGeneratedDeleteColumn,
  useDeleteLabel as useGeneratedDeleteLabel,
  useReorderColumns as useGeneratedReorderColumns,
  useSetTaskLabels as useGeneratedSetTaskLabels,
  useUpdateColumn as useGeneratedUpdateColumn,
  useUpdateLabel as useGeneratedUpdateLabel
} from '@/api/generated/projects/projects';
import { getErrorMessage } from '@/lib/utils';

/** Puts a board the API returned (columns, labels, tasks) into the cached project. */
export const saveBoardToCache = (
  queryClient: QueryClient,
  projectId: number,
  board: BoardResponseDto
) =>
  queryClient.setQueryData<ProjectResponseDto>(getGetProjectByIdQueryKey(projectId), (project) =>
    project
      ? { ...project, columns: board.columns, labels: board.labels, tasks: board.tasks }
      : project
  );

/** Shared options: save the returned board, and say what went wrong on failure. */
const useBoardOptions = (failure: string) => {
  const queryClient = useQueryClient();
  return {
    mutation: {
      onSuccess: (board: BoardResponseDto, { projectId }: { projectId: number }) =>
        saveBoardToCache(queryClient, projectId, board),
      onError: (error: unknown) =>
        toast.error(failure, { description: getErrorMessage(error as Error) })
    }
  };
};

export const useCreateColumn = () =>
  useGeneratedCreateColumn(useBoardOptions("Couldn't add the column"));

export const useUpdateColumn = () =>
  useGeneratedUpdateColumn(useBoardOptions("Couldn't save the column"));

export const useReorderColumns = () =>
  useGeneratedReorderColumns(useBoardOptions("Couldn't move the column"));

export const useDeleteColumn = () =>
  useGeneratedDeleteColumn(useBoardOptions("Couldn't delete the column"));

export const useCreateLabel = () =>
  useGeneratedCreateLabel(useBoardOptions("Couldn't add the label"));

export const useUpdateLabel = () =>
  useGeneratedUpdateLabel(useBoardOptions("Couldn't save the label"));

export const useDeleteLabel = () =>
  useGeneratedDeleteLabel(useBoardOptions("Couldn't delete the label"));

export const useSetTaskLabels = () =>
  useGeneratedSetTaskLabels(useBoardOptions("Couldn't change the task's labels"));
