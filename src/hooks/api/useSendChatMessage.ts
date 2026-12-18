import { useQueryClient } from '@tanstack/react-query';
import { getGetChatsQueryKey, useSendMessage } from '@/api/generated/chats/chats';
import type { ChatListPages, ChatMessagePages } from '@/components/chats/types';
import { appendMessageToPages, applyIncomingMessage } from '@/lib/chatUtils';
import { getChatMessagesQueryKey } from './useChatMessages';

/**
 * Sends a message, adds it to the open conversation right away and moves the
 * chat to the top of the list. The socket echo of the same message is ignored.
 */
export const useSendChatMessage = () => {
  const queryClient = useQueryClient();
  return useSendMessage({
    mutation: {
      onSuccess: (message) => {
        queryClient.setQueryData<ChatMessagePages>(
          getChatMessagesQueryKey(message.chatId),
          (pages) => appendMessageToPages(pages, message)
        );
        for (const [key, pages] of queryClient.getQueriesData<ChatListPages>({
          queryKey: getGetChatsQueryKey()
        })) {
          // Our own message never adds an unread, so the author is "me" here
          const updated = applyIncomingMessage(pages, message, message.author?.id);
          if (updated) queryClient.setQueryData(key, updated);
          else void queryClient.invalidateQueries({ queryKey: key, exact: true });
        }
      }
    }
  });
};
