import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import {
  getCommentReplies,
  getComments,
  getGetCommentsQueryKey,
  getGetCommentRepliesQueryKey,
  useCreateComment,
  useDeleteComment,
  useUpdateComment
} from '@/api/generated/comments/comments';
import {
  getGetAllArticlesQueryKey,
  getGetArticleByIdQueryKey
} from '@/api/generated/articles/articles';
import {
  getGetAllSnippetsQueryKey,
  getGetSnippetByIdQueryKey
} from '@/api/generated/snippets/snippets';
import type { CommentOrder, CommentTarget } from '@/api/model';
import { nextPageOf } from '@/lib/commentUtils';
import { COMMENTS_PAGE_SIZE, REPLIES_PAGE_SIZE } from '@/components/comments/constants';

/** What a comment section is attached to */
export type CommentSubject = { type: CommentTarget; id: number };

/**
 * Key for one comment section in one order. It starts with
 * getGetCommentsQueryKey(), so invalidating that prefix refreshes every section.
 */
export const getCommentThreadQueryKey = (subject: CommentSubject, order: CommentOrder) =>
  [...getGetCommentsQueryKey(), 'infinite', subject.type, subject.id, order] as const;

/** Top-level comments a page at a time; `fetchNextPage` loads the next page. */
export const useCommentThread = (subject: CommentSubject, order: CommentOrder) =>
  useInfiniteQuery({
    queryKey: getCommentThreadQueryKey(subject, order),
    queryFn: ({ pageParam, signal }) =>
      getComments(
        {
          targetType: subject.type,
          targetId: subject.id,
          order,
          page: pageParam,
          limit: COMMENTS_PAGE_SIZE
        },
        undefined,
        signal
      ),
    initialPageParam: 1,
    getNextPageParam: (last) => nextPageOf(last.meta)
  });

/**
 * The replies after a thread's first three. Disabled until the reader asks
 * for them, then loads a page per `fetchNextPage`.
 */
export const useCommentReplies = (commentId: number, enabled: boolean) =>
  useInfiniteQuery({
    queryKey: [...getGetCommentRepliesQueryKey(commentId), 'infinite'] as const,
    queryFn: ({ pageParam, signal }) =>
      getCommentReplies(
        commentId,
        { page: pageParam, limit: REPLIES_PAGE_SIZE },
        undefined,
        signal
      ),
    initialPageParam: 1,
    getNextPageParam: (last) => nextPageOf(last.meta),
    enabled
  });

/**
 * Create, edit and delete for one comment section. Every change refetches
 * the section and its replies, and the item's lists and page, whose cards
 * show the comment count.
 */
export const useCommentActions = (subject: CommentSubject) => {
  const queryClient = useQueryClient();
  const refresh = async () => {
    const [listKey, detailKey] =
      subject.type === 'ARTICLE'
        ? [getGetAllArticlesQueryKey(), getGetArticleByIdQueryKey(subject.id)]
        : [getGetAllSnippetsQueryKey(), getGetSnippetByIdQueryKey(subject.id)];
    await Promise.all([
      // Sections are keyed under /v1/comments, reply pages under /v1/comments/:id/replies
      queryClient.invalidateQueries({
        predicate: ({ queryKey }) => String(queryKey[0]).startsWith('/v1/comments')
      }),
      queryClient.invalidateQueries({ queryKey: listKey }),
      queryClient.invalidateQueries({ queryKey: detailKey })
    ]);
  };
  const mutation = { mutation: { onSuccess: refresh } };
  const create = useCreateComment(mutation);
  const update = useUpdateComment(mutation);
  const remove = useDeleteComment(mutation);

  return {
    /** Posts a comment, or a reply when `parentId` is given */
    post: (body: string, parentId?: number) =>
      create.mutateAsync({
        data: { targetType: subject.type, targetId: subject.id, body, parentId }
      }),
    edit: (id: number, body: string) => update.mutateAsync({ id, data: { body } }),
    remove: (id: number) => remove.mutateAsync({ id }),
    isPosting: create.isPending,
    isEditing: update.isPending,
    isRemoving: remove.isPending
  };
};
