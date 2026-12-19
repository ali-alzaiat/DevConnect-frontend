import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useForkSnippet as useGeneratedForkSnippet } from '@/api/generated/snippets/snippets';
import { useForkSnippet } from './useForkSnippet';

vi.mock('@/api/generated/snippets/snippets', () => ({
  useForkSnippet: vi.fn(),
  getGetAllSnippetsQueryKey: () => ['/v1/snippet'],
  getGetSnippetByIdQueryKey: (id: number) => [`/v1/snippet/${id}`]
}));
vi.mock('@tanstack/react-query', () => ({ useQueryClient: vi.fn() }));
vi.mock('react-router', () => ({ useNavigate: vi.fn() }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe('useForkSnippet', () => {
  const navigate = vi.fn();
  const mutate = vi.fn();
  const queryClient = { setQueryData: vi.fn(), invalidateQueries: vi.fn() };

  /** The options the hook passed to the generated mutation */
  const mutationOptions = () =>
    vi.mocked(useGeneratedForkSnippet).mock.calls[0][0]!.mutation as {
      onSuccess: (fork: unknown) => void;
      onError: () => void;
    };

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useNavigate).mockReturnValue(navigate);
    vi.mocked(useQueryClient).mockReturnValue(queryClient as never);
    vi.mocked(useGeneratedForkSnippet).mockReturnValue({ mutate, isPending: false } as never);
  });

  it('forks the snippet it was given', () => {
    const { result } = renderHook(() => useForkSnippet(7));
    result.current.fork();
    expect(mutate).toHaveBeenCalledWith({ id: 7 });
  });

  it('opens the new copy and refreshes the original and the lists', () => {
    renderHook(() => useForkSnippet(7));
    const fork = { id: 20, forkedFrom: { id: 7, name: 'debounce' } };
    mutationOptions().onSuccess(fork);

    expect(queryClient.setQueryData).toHaveBeenCalledWith(['/v1/snippet/20'], fork);
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: ['/v1/snippet/7'] });
    expect(queryClient.invalidateQueries).toHaveBeenCalledWith({ queryKey: ['/v1/snippet'] });
    expect(navigate).toHaveBeenCalledWith('/snippets/20');
    expect(toast.success).toHaveBeenCalled();
  });

  it('says so when the fork fails', () => {
    renderHook(() => useForkSnippet(7));
    mutationOptions().onError();
    expect(toast.error).toHaveBeenCalledWith("Couldn't fork this snippet. Try again.");
    expect(navigate).not.toHaveBeenCalled();
  });
});
