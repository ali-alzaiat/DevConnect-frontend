import { useIsMutating, useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  getGetAllArticlesQueryKey,
  getGetArticleByIdQueryKey
} from '@/api/generated/articles/articles';
import {
  getGetAllSnippetsQueryKey,
  getGetSnippetByIdQueryKey
} from '@/api/generated/snippets/snippets';
import {
  addArticleReaction,
  addSnippetReaction,
  removeArticleReaction,
  removeSnippetReaction
} from '@/api/generated/reactions/reactions';
import type { ReactionSummaryDto, ReactionType } from '@/api/model';
import { hasReacted, toggleReactionSummary } from '@/lib/reactions';

export type ReactionTarget = 'article' | 'snippet';

type WithReactions = { id: number; reactions?: ReactionSummaryDto };
type Page = { data: WithReactions[] };
type Snapshot = [QueryKey, unknown][];

const ENDPOINTS = {
  article: {
    add: addArticleReaction,
    remove: removeArticleReaction,
    detailKey: getGetArticleByIdQueryKey,
    listKey: getGetAllArticlesQueryKey
  },
  snippet: {
    add: addSnippetReaction,
    remove: removeSnippetReaction,
    detailKey: getGetSnippetByIdQueryKey,
    listKey: getGetAllSnippetsQueryKey
  }
} as const;

const isPage = (value: unknown): value is Page => !!value && Array.isArray((value as Page).data);

/**
 * Toggles one of the signed-in user's reactions on an article or snippet.
 *
 * The change shows at once on the detail page and on every cached list page
 * that holds the item, and rolls back with a toast if the server refuses.
 * The server's counts replace the guess once the last click for this item
 * settles, so fast repeated clicks never flicker back to an older state.
 */
export const useToggleReaction = (target: ReactionTarget, id: number) => {
  const queryClient = useQueryClient();
  const endpoints = ENDPOINTS[target];
  const mutationKey = ['toggleReaction', target, id];
  const pending = useIsMutating({ mutationKey });

  /** Writes a summary (or a function of the old one) into every cached copy */
  const writeSummary = (next: (old?: ReactionSummaryDto) => ReactionSummaryDto) => {
    queryClient.setQueryData<WithReactions>(endpoints.detailKey(id), (old) =>
      old ? { ...old, reactions: next(old.reactions) } : old
    );
    queryClient.setQueriesData({ queryKey: endpoints.listKey() }, (old: unknown) =>
      isPage(old)
        ? {
            ...old,
            data: old.data.map((item) =>
              item.id === id ? { ...item, reactions: next(item.reactions) } : item
            )
          }
        : old
    );
  };

  const mutation = useMutation({
    mutationKey,
    mutationFn: ({ type, remove }: { type: ReactionType; remove: boolean }) =>
      remove ? endpoints.remove(id, type) : endpoints.add(id, type),
    onMutate: async ({ type }) => {
      await queryClient.cancelQueries({ queryKey: endpoints.detailKey(id) });
      await queryClient.cancelQueries({ queryKey: endpoints.listKey() });
      const snapshot: Snapshot = [
        ...queryClient.getQueriesData({ queryKey: endpoints.detailKey(id) }),
        ...queryClient.getQueriesData({ queryKey: endpoints.listKey() })
      ];
      writeSummary((old) => toggleReactionSummary(old, type));
      return { snapshot };
    },
    onError: (_error, _vars, context) => {
      context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
      toast.error("Couldn't save your reaction. Try again.");
    },
    onSuccess: (summary) => {
      // Only the last click for this item decides the final state
      if (queryClient.isMutating({ mutationKey }) <= 1) writeSummary(() => summary);
    }
  });

  return {
    /** Adds the reaction if the user has not made it yet, removes it otherwise */
    toggle: (type: ReactionType, current: ReactionSummaryDto | undefined) =>
      mutation.mutate({ type, remove: hasReacted(current, type) }),
    isPending: pending > 0
  };
};
