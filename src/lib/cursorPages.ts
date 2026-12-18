import { keepPreviousData, type InfiniteData } from '@tanstack/react-query';
import type { PaginationMetaDto } from '@/api/model';

/** Items per page on the full list pages. Divisible by 2 and 3 to fill grid rows. */
export const LIST_PAGE_SIZE = 12;

type CursorPage<T> = { data?: T[]; meta: PaginationMetaDto };

/**
 * Query options shared by every cursor-paginated list: start without a
 * cursor, ask for the next page with the last page's `meta.nextCursor`, and
 * keep showing the current results while a new search loads.
 */
export const cursorPageOptions = {
  initialPageParam: undefined as string | undefined,
  getNextPageParam: (lastPage: { meta: PaginationMetaDto }) =>
    lastPage.meta.nextCursor ?? undefined,
  placeholderData: keepPreviousData
};

/** Every item loaded so far, in order. */
export const flattenPages = <T>(data: InfiniteData<CursorPage<T>, unknown> | undefined): T[] =>
  data?.pages.flatMap((page) => page.data ?? []) ?? [];

/**
 * Total matches, which only the first page (requested without a cursor)
 * counts. `undefined` when the API did not count them.
 */
export const totalFromPages = <T>(
  data: InfiniteData<CursorPage<T>, unknown> | undefined
): number | undefined => data?.pages[0]?.meta.total;
