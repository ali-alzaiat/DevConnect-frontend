import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { getGetChatsQueryKey } from '@/api/generated/chats/chats';
import type { ChatResponseDto, MessageResponseDto } from '@/api/model';
import { CHAT_EVENTS, CHAT_SOCKET_NAMESPACE } from '@/components/chats/constants';
import type { ChatMessagePages, PresenceUpdate } from '@/components/chats/types';
import { appendMessageToPages, applyPresenceUpdate } from '@/lib/chatUtils';
import { getChatMessagesQueryKey } from './useChatMessages';

/**
 * Keeps the chat caches live while the user is signed in.
 * Connects to the backend's `/chat` Socket.IO namespace with the access
 * token and writes incoming events into the TanStack Query cache, so the
 * chat page re-renders without polling. Being connected is also what marks
 * the user as online for their contacts.
 */
export const useChatSocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const socket = io(`${import.meta.env.VITE_BACKEND_URL ?? ''}${CHAT_SOCKET_NAMESPACE}`, {
      auth: { token },
      transports: ['websocket']
    });

    socket.on(CHAT_EVENTS.messageNew, (message: MessageResponseDto) => {
      queryClient.setQueryData<ChatMessagePages>(getChatMessagesQueryKey(message.chatId), (pages) =>
        appendMessageToPages(pages, message)
      );
      // Last message, unread count and order all change
      void queryClient.invalidateQueries({ queryKey: getGetChatsQueryKey() });
    });

    socket.on(CHAT_EVENTS.chatNew, () => {
      void queryClient.invalidateQueries({ queryKey: getGetChatsQueryKey() });
    });

    socket.on(CHAT_EVENTS.presenceUpdate, (update: PresenceUpdate) => {
      queryClient.setQueryData<ChatResponseDto[]>(getGetChatsQueryKey(), (chats) =>
        applyPresenceUpdate(chats, update)
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);
};
