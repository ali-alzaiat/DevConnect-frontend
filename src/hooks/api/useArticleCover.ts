import { useQueryClient } from '@tanstack/react-query';
import {
  getGetAllArticlesQueryKey,
  getGetArticleByIdQueryKey,
  useRemoveArticleCover,
  useUploadArticleCover
} from '@/api/generated/articles/articles';
import type { ArticleResponseDto } from '@/api/model';

/**
 * What to do with an article's cover when the form is saved:
 * a File uploads a new one, null removes it, undefined leaves it alone.
 */
export type CoverChange = File | null | undefined;

/**
 * Uploads or removes an article's cover. The open article page is patched
 * from the response (keeping the caller's permission, which update responses
 * leave out) and article lists are refetched so cards show the new cover.
 */
export const useArticleCover = () => {
  const queryClient = useQueryClient();
  const sync = (article: ArticleResponseDto) => {
    queryClient.setQueryData(
      getGetArticleByIdQueryKey(article.id),
      (old: ArticleResponseDto | undefined) =>
        old ? { ...article, permission: old.permission } : old
    );
    void queryClient.invalidateQueries({ queryKey: getGetAllArticlesQueryKey() });
  };
  const upload = useUploadArticleCover({ mutation: { onSuccess: sync } });
  const remove = useRemoveArticleCover({ mutation: { onSuccess: sync } });

  return {
    /** Applies a cover change; resolves without a request when there is none */
    saveCover: async (articleId: number, change: CoverChange) => {
      if (change === undefined) return;
      if (change === null) {
        await remove.mutateAsync({ id: articleId });
        return;
      }
      await upload.mutateAsync({ id: articleId, data: { file: change } });
    },
    isPending: upload.isPending || remove.isPending
  };
};
