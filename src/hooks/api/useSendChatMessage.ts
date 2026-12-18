import { useQueryClient } from '@tanstack/react-query';
import { getGetChatsQueryKey, useSendMessage } from '@/api/generated/chats/chats';
import type { ChatMessagePages } from '@/components/chats/types';
import { appendMessageToPages } from '@/lib/chatUtils';
import { getChatMessagesQueryKey } from './useChatMessages';

/** Sends a message and adds it to the open conversation right away. */
export const useSendChatMessage = () => {
  const queryClient = useQueryClient();
  return useSendMessage({
    mutation: {
      onSuccess: (message) => {
        queryClient.setQueryData<ChatMessagePages>(
          getChatMessagesQueryKey(message.chatId),
          (pages) => appendMessageToPages(pages, message)
        );
        void queryClient.invalidateQueries({ queryKey: getGetChatsQueryKey() });
      }
    }
  });
};
