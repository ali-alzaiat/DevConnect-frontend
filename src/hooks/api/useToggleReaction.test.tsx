import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { toast } from 'sonner';
import { addArticleReaction, removeArticleReaction } from '@/api/generated/reactions/reactions';
import type { ReactionSummaryDto } from '@/api/model';
import { useToggleReaction } from './useToggleReaction';

vi.mock('@/api/generated/reactions/reactions', () => ({
  addArticleReaction: vi.fn(),
  removeArticleReaction: vi.fn(),
  addSnippetReaction: vi.fn(),
  removeSnippetReaction: vi.fn()
}));

vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));

const before: ReactionSummaryDto = { counts: { LIKE: 1, INSIGHTFUL: 0, FIRE: 0 }, mine: [] };
const listKey = ['/v1/article', { page: 1, limit: 10 }];
const detailKey = ['/v1/article/5'];

const setup = () => {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  queryClient.setQueryData(detailKey, { id: 5, reactions: before });
  queryClient.setQueryData(listKey, {
    data: [
      { id: 4, reactions: before },
      { id: 5, reactions: before }
    ]
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(() => useToggleReaction('article', 5), { wrapper });
  const detail = () => queryClient.getQueryData<{ reactions: ReactionSummaryDto }>(detailKey);
  const list = () =>
    queryClient.getQueryData<{ data: { id: number; reactions: ReactionSummaryDto }[] }>(listKey);
  return { result, detail, list };
};

describe('useToggleReaction', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows the reaction at once on the detail page and in lists', async () => {
    let resolve: (value: ReactionSummaryDto) => void = () => {};
    vi.mocked(addArticleReaction).mockReturnValue(new Promise((r) => (resolve = r)));
    const { result, detail, list } = setup();

    act(() => result.current.toggle('LIKE', before));

    await waitFor(() => expect(detail()?.reactions.counts.LIKE).toBe(2));
    expect(detail()?.reactions.mine).toEqual(['LIKE']);
    expect(list()?.data[1].reactions.counts.LIKE).toBe(2);
    expect(list()?.data[0].reactions).toBe(before);
    expect(addArticleReaction).toHaveBeenCalledWith(5, 'LIKE');

    const server = { counts: { LIKE: 7, INSIGHTFUL: 0, FIRE: 0 }, mine: ['LIKE' as const] };
    act(() => resolve(server));
    await waitFor(() => expect(detail()?.reactions).toEqual(server));
  });

  it('removes a reaction the user already made', async () => {
    vi.mocked(removeArticleReaction).mockResolvedValue(before);
    const { result } = setup();

    act(() => result.current.toggle('LIKE', { ...before, mine: ['LIKE'] }));

    await waitFor(() => expect(removeArticleReaction).toHaveBeenCalledWith(5, 'LIKE'));
  });

  it('rolls back and tells the user when saving fails', async () => {
    vi.mocked(addArticleReaction).mockRejectedValue(new Error('offline'));
    const { result, detail, list } = setup();

    act(() => result.current.toggle('FIRE', before));

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(detail()?.reactions).toEqual(before);
    expect(list()?.data[1].reactions).toEqual(before);
  });
});
