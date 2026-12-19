import { describe, it, expect, vi } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useMoveTask } from './useMoveTask';
import {
  getGetProjectByIdQueryKey,
  useMoveTask as useGeneratedMoveTask
} from '@/api/generated/projects/projects';
import { ProjectResponseDto } from '@/api/model';

vi.mock('@/api/generated/projects/projects', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/api/generated/projects/projects')>()),
  useMoveTask: vi.fn()
}));

describe('useMoveTask', () => {
  it('puts the saved task list into the cached project', () => {
    const queryClient = new QueryClient();
    const project = { id: 7, title: 'Board', tasks: [] } as unknown as ProjectResponseDto;
    queryClient.setQueryData(getGetProjectByIdQueryKey(7), project);
    const wrapper = ({ children }: { children: ReactNode }) =>
      createElement(QueryClientProvider, { client: queryClient }, children);

    renderHook(() => useMoveTask(), { wrapper });
    const options = vi.mocked(useGeneratedMoveTask).mock.calls[0][0]!;
    const tasks = [{ id: 1, title: 'A', description: '', dueDate: '', status: 'DONE', order: 0 }];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (options.mutation!.onSuccess as any)(tasks, { projectId: 7, taskId: 1, data: {} });

    expect(queryClient.getQueryData<ProjectResponseDto>(getGetProjectByIdQueryKey(7))).toEqual({
      ...project,
      tasks
    });
  });
});
