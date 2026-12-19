import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  bookmarkArticle,
  bookmarkSnippet,
  getGetBookmarkIdsQueryKey,
  getListBookmarksQueryKey,
  removeArticleBookmark,
  removeSnippetBookmark,
  useGetBookmarkIds
} from '@/api/generated/bookmarks/bookmarks';
import { BookmarkType, type BookmarkIdsDto } from '@/api/model';

const idsKey = getGetBookmarkIdsQueryKey();

const field = (type: BookmarkType) => (type === BookmarkType.article ? 'articleIds' : 'snippetIds');

/** Adds or drops one id in the cached "what have I saved" lists. */
export const withBookmark = (
  ids: BookmarkIdsDto | undefined,
  type: BookmarkType,
  id: number,
  saved: boolean
): BookmarkIdsDto => {
  const current = ids ?? { articleIds: [], snippetIds: [] };
  const key = field(type);
  const without = current[key].filter((existing) => existing !== id);
  return { ...current, [key]: saved ? [id, ...without] : without };
};

/**
 * Everything the signed-in user has saved, fetched once and shared by every
 * bookmark button on the page.
 */
export const useBookmarkIds = () => useGetBookmarkIds({ query: { staleTime: 5 * 60_000 } });

/**
 * Save state and a toggle for one article or snippet. The button flips at
 * once and flips back with a toast if the server refuses.
 */
export const useBookmark = (type: BookmarkType, id: number) => {
  const queryClient = useQueryClient();
  const { data, isPending: loading } = useBookmarkIds();
  const saved = data?.[field(type)].includes(id) ?? false;

  const mutation = useMutation({
    mutationFn: (save: boolean) => {
      if (type === BookmarkType.article) {
        return save ? bookmarkArticle(id) : removeArticleBookmark(id);
      }
      return save ? bookmarkSnippet(id) : removeSnippetBookmark(id);
    },
    onMutate: async (save) => {
      await queryClient.cancelQueries({ queryKey: idsKey });
      const previous = queryClient.getQueryData<BookmarkIdsDto>(idsKey);
      queryClient.setQueryData<BookmarkIdsDto>(idsKey, (ids) => withBookmark(ids, type, id, save));
      return { previous };
    },
    onError: (_error, save, context) => {
      queryClient.setQueryData(idsKey, context?.previous);
      toast.error(save ? "Couldn't save that. Try again." : "Couldn't remove that. Try again.");
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: idsKey });
      // No params: matches every page and tab of the reading list
      void queryClient.invalidateQueries({ queryKey: getListBookmarksQueryKey() });
    }
  });

  return {
    saved,
    loading,
    pending: mutation.isPending,
    toggle: () => mutation.mutate(!saved)
  };
};
