import { useInfiniteQuery } from '@tanstack/react-query';
import { getChats, getGetChatsQueryKey } from '@/api/generated/chats/chats';
import { CHATS_PAGE_SIZE } from '@/components/chats/constants';

/**
 * Query key for one search of the chat list. Every key starts with
 * getGetChatsQueryKey(), so invalidating that prefix refreshes all of them.
 */
export const getChatListQueryKey = (q = '') => [...getGetChatsQueryKey(), 'infinite', q] as const;

/** Loads the chat list a page at a time; `fetchNextPage` loads older chats. */
export const useChatList = (q = '') =>
  useInfiniteQuery({
    queryKey: getChatListQueryKey(q),
    queryFn: ({ pageParam, signal }) =>
      getChats({ cursor: pageParam, limit: CHATS_PAGE_SIZE, q: q || undefined }, undefined, signal),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined
  });
