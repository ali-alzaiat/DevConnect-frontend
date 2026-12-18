import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';
import { getGetArticleByIdQueryOptions } from '@/api/generated/articles/articles';
import { getGetProjectByIdQueryOptions } from '@/api/generated/projects/projects';
import { getGetSnippetByIdQueryOptions } from '@/api/generated/snippets/snippets';

/**
 * How long the pointer has to rest on a link before we prefetch. Short enough
 * to finish before a typical click (~200-300ms after hover), long enough to
 * skip links the cursor only sweeps across on its way somewhere else.
 */
export const PREFETCH_HOVER_DELAY_MS = 80;

type NetworkInformationLike = { saveData?: boolean };

/** True when the browser asks us to save data (e.g. Chrome's Lite mode). */
const prefersReducedData = () =>
  (navigator as Navigator & { connection?: NetworkInformationLike }).connection?.saveData === true;

export type PrefetchHandlers = {
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onFocus: () => void;
  onTouchStart: () => void;
};

/**
 * Returns event handlers that warm the React Query cache when the user shows
 * intent to open a link: resting the pointer on it, focusing it with the
 * keyboard, or touching it. Spread the result onto the link element.
 *
 * `prefetchQuery` is a no-op while the cached data is still fresh (the app's
 * default staleTime is 5 minutes), so repeated hovers cost nothing.
 */
export const usePrefetchOnIntent = (
  prefetch: (queryClient: QueryClient) => Promise<unknown>,
  delay = PREFETCH_HOVER_DELAY_MS
): PrefetchHandlers => {
  const queryClient = useQueryClient();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const prefetchRef = useRef(prefetch);

  useEffect(() => {
    prefetchRef.current = prefetch;
  });

  const cancel = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = undefined;
  }, []);

  useEffect(() => cancel, [cancel]);

  const run = useCallback(() => {
    cancel();
    if (prefersReducedData()) return;
    // A failed prefetch is not an error for the user: the detail page
    // fetches again on open and shows its own error state.
    prefetchRef.current(queryClient).catch(() => undefined);
  }, [cancel, queryClient]);

  return useMemo(
    () => ({
      onMouseEnter: () => {
        cancel();
        timer.current = setTimeout(run, delay);
      },
      onMouseLeave: cancel,
      onFocus: run,
      onTouchStart: run
    }),
    [cancel, run, delay]
  );
};

/** Prefetches an article's detail page data on hover or focus. */
export const usePrefetchArticle = (id: number) =>
  usePrefetchOnIntent((queryClient) =>
    queryClient.prefetchQuery(getGetArticleByIdQueryOptions(id))
  );

/** Prefetches a project's detail page data (with its board) on hover or focus. */
export const usePrefetchProject = (id: number) =>
  usePrefetchOnIntent((queryClient) =>
    queryClient.prefetchQuery(getGetProjectByIdQueryOptions(id))
  );

/** Prefetches a snippet's detail page data on hover or focus. */
export const usePrefetchSnippet = (id: number) =>
  usePrefetchOnIntent((queryClient) =>
    queryClient.prefetchQuery(getGetSnippetByIdQueryOptions(id))
  );
