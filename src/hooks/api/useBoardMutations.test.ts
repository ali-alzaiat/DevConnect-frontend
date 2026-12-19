import { describe, expect, it } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import { saveBoardToCache } from './useBoardMutations';
import { getGetProjectByIdQueryKey } from '@/api/generated/projects/projects';
import { BoardResponseDto, ProjectResponseDto } from '@/api/model';

describe('saveBoardToCache', () => {
  it('replaces columns, labels and tasks of the cached project', () => {
    const queryClient = new QueryClient();
    const project = {
      id: 7,
      title: 'Board',
      permission: 'OWNER',
      tasks: [],
      columns: [],
      labels: []
    } as unknown as ProjectResponseDto;
    queryClient.setQueryData(getGetProjectByIdQueryKey(7), project);
    const board: BoardResponseDto = {
      columns: [{ id: 1, name: 'To do', category: 'TO_DO', order: 0 }],
      labels: [{ id: 2, name: 'bug', color: 'red' }],
      tasks: []
    };

    saveBoardToCache(queryClient, 7, board);

    expect(queryClient.getQueryData(getGetProjectByIdQueryKey(7))).toEqual({
      ...project,
      ...board
    });
  });

  it('leaves an uncached project alone', () => {
    const queryClient = new QueryClient();
    saveBoardToCache(queryClient, 8, { columns: [], labels: [], tasks: [] });
    expect(queryClient.getQueryData(getGetProjectByIdQueryKey(8))).toBeUndefined();
  });
});
