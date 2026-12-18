import { useQueryClient } from '@tanstack/react-query';
import { getGetChatsQueryKey, useMarkRead } from '@/api/generated/chats/chats';

/** Marks a chat as read and refreshes the unread badges. */
export const useMarkChatRead = () => {
  const queryClient = useQueryClient();
  return useMarkRead({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getGetChatsQueryKey() });
      }
    }
  });
};
