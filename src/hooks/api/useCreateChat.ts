import { useQueryClient } from '@tanstack/react-query';
import {
  getGetChatsQueryKey,
  useCreateChat as useGeneratedCreateChat
} from '@/api/generated/chats/chats';

/** Creates (or reopens an existing direct) chat and refreshes the chat list. */
export const useCreateChat = () => {
  const queryClient = useQueryClient();
  return useGeneratedCreateChat({
    mutation: {
      onSuccess: () => {
        void queryClient.invalidateQueries({ queryKey: getGetChatsQueryKey() });
      }
    }
  });
};
