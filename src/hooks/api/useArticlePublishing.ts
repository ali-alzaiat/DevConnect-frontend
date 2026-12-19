import { useQueryClient } from '@tanstack/react-query';
import {
  getGetAllArticlesQueryKey,
  getGetArticleByIdQueryKey,
  useUpdateArticle
} from '@/api/generated/articles/articles';
import { ArticleStatus, type ArticleResponseDto } from '@/api/model';

/**
 * Publishes, schedules or unpublishes an article. Only its author may call
 * these. The open detail page is patched in place (update responses carry no
 * `permission`, so the cached one is kept) and every article list refetches,
 * because the article moves between the feed, Drafts and Scheduled.
 */
export const useArticlePublishing = (id: number) => {
  const queryClient = useQueryClient();
  const { mutateAsync, isPending } = useUpdateArticle({
    mutation: {
      onSuccess: (article: ArticleResponseDto) => {
        queryClient.setQueryData(getGetArticleByIdQueryKey(id), (old: object | undefined) =>
          old
            ? {
                ...old,
                status: article.status,
                publishAt: article.publishAt,
                publishedAt: article.publishedAt
              }
            : old
        );
        void queryClient.invalidateQueries({ queryKey: getGetAllArticlesQueryKey() });
      }
    }
  });

  return {
    publishNow: () => mutateAsync({ id, data: { status: ArticleStatus.PUBLISHED } }),
    schedule: (publishAt: Date) =>
      mutateAsync({
        id,
        data: { status: ArticleStatus.SCHEDULED, publishAt: publishAt.toISOString() }
      }),
    moveToDrafts: () => mutateAsync({ id, data: { status: ArticleStatus.DRAFT } }),
    isPending
  };
};
