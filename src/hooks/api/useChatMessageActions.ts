import { useQueryClient } from '@tanstack/react-query';
import {
  getGetChatsQueryKey,
  getGetUnreadTotalQueryKey,
  useDeleteMessage,
  useEditMessage,
  useLeaveChat
} from '@/api/generated/chats/chats';
import type { ChatMessageDto } from '@/api/model';
import type { ChatListPages, ChatMessagePages } from '@/components/chats/types';
import { applyMessageUpdate, removeChatFromPages, replaceMessageInPages } from '@/lib/chatUtils';
import { getChatMessagesQueryKey } from './useChatMessages';

/** Writes an edited or deleted message into the conversation and the chat list. */
const useApplyMessageUpdate = () => {
  const queryClient = useQueryClient();
  return (message: ChatMessageDto) => {
    queryClient.setQueryData<ChatMessagePages>(getChatMessagesQueryKey(message.chatId), (pages) =>
      replaceMessageInPages(pages, message)
    );
    queryClient.setQueriesData<ChatListPages>({ queryKey: getGetChatsQueryKey() }, (pages) =>
      applyMessageUpdate(pages, message)
    );
  };
};

/** Edits one of your own messages and shows the change right away. */
export const useEditChatMessage = () => {
  const apply = useApplyMessageUpdate();
  return useEditMessage({ mutation: { onSuccess: apply } });
};

/** Deletes one of your own messages; it stays in the history as deleted. */
export const useDeleteChatMessage = () => {
  const apply = useApplyMessageUpdate();
  return useDeleteMessage({ mutation: { onSuccess: apply } });
};

/** Leaves a group chat and removes it from the list. */
export const useLeaveGroupChat = () => {
  const queryClient = useQueryClient();
  return useLeaveChat({
    mutation: {
      onSuccess: (_, { id }) => {
        queryClient.setQueriesData<ChatListPages>({ queryKey: getGetChatsQueryKey() }, (pages) =>
          removeChatFromPages(pages, id)
        );
        queryClient.removeQueries({ queryKey: getChatMessagesQueryKey(id) });
        void queryClient.invalidateQueries({ queryKey: getGetUnreadTotalQueryKey() });
      }
    }
  });
};
