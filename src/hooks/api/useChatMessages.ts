import { useInfiniteQuery } from '@tanstack/react-query';
import { getGetMessagesQueryKey, getMessages } from '@/api/generated/chats/chats';
import { MESSAGES_PAGE_SIZE } from '@/components/chats/constants';

/** Query key for a chat's paged messages. Shared with the socket and send hooks. */
export const getChatMessagesQueryKey = (chatId: number) =>
  [...getGetMessagesQueryKey(chatId), 'infinite'] as const;

/**
 * Loads a chat's messages newest page first. `fetchNextPage` loads older
 * messages using the cursor the backend returns.
 */
export const useChatMessages = (chatId: number | null) =>
  useInfiniteQuery({
    queryKey: getChatMessagesQueryKey(chatId ?? 0),
    queryFn: ({ pageParam, signal }) =>
      getMessages(
        chatId as number,
        { cursor: pageParam, limit: MESSAGES_PAGE_SIZE },
        undefined,
        signal
      ),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: chatId !== null
  });
