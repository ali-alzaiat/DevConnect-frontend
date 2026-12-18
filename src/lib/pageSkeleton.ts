import type { PageSkeletonVariant } from '@/components/general/types';

/** Pages that open on a single long column: one item, a profile or a form. */
const readingPaths = [/^\/articles\/[^/]+$/, /^\/users\/[^/]+$/, /^\/profile$/, /^\/settings$/];

/** Pages that fill the whole width: the project board and chat. */
const boardPaths = [/^\/projects\/[^/]+$/, /^\/chats$/];

/**
 * Picks the loading skeleton that best matches the page at `pathname`,
 * so the layout does not jump when the real page replaces it.
 */
export function skeletonVariantFor(pathname: string): PageSkeletonVariant {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (boardPaths.some((pattern) => pattern.test(path))) return 'board';
  if (readingPaths.some((pattern) => pattern.test(path))) return 'reading';
  return 'grid';
}
