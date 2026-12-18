import { useQueryClient } from '@tanstack/react-query';
import {
  getGetChatsQueryKey,
  getGetUnreadTotalQueryKey,
  useMarkRead
} from '@/api/generated/chats/chats';
import type { ChatListPages } from '@/components/chats/types';
import { setChatUnreadCount } from '@/lib/chatUtils';

/**
 * Marks a chat as read and clears its unread badge without refetching the
 * list. The sidebar's unread total is recounted.
 */
export const useMarkChatRead = () => {
  const queryClient = useQueryClient();
  return useMarkRead({
    mutation: {
      onSuccess: (_, { id }) => {
        queryClient.setQueriesData<ChatListPages>({ queryKey: getGetChatsQueryKey() }, (pages) =>
          setChatUnreadCount(pages, id, 0)
        );
        void queryClient.invalidateQueries({ queryKey: getGetUnreadTotalQueryKey() });
      }
    }
  });
};
