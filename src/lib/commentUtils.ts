import type { CommentReplyDto } from '@/api/model';

/**
 * Joins pages of comments, dropping repeats. Offset pages shift when someone
 * posts while you read, so the same comment can come back on the next page.
 */
export const uniqueById = <T extends { id: number }>(pages: T[][]): T[] => {
  const seen = new Set<number>();
  return pages.flat().filter((item) => (seen.has(item.id) ? false : (seen.add(item.id), true)));
};

/** Next page number for a paged response, or undefined on the last page */
export const nextPageOf = (meta: { page: number; totalPages: number }): number | undefined =>
  meta.page < meta.totalPages ? meta.page + 1 : undefined;

/** "1 comment", "4 comments" */
export const commentCountLabel = (count: number): string =>
  `${count} ${count === 1 ? 'comment' : 'comments'}`;

/** The replies a thread shows: the preview, then any loaded pages, without repeats */
export const mergeReplies = (
  preview: CommentReplyDto[],
  loaded: CommentReplyDto[][]
): CommentReplyDto[] => uniqueById([preview, ...loaded]);
