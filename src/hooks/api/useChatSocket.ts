import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { getGetChatsQueryKey, getGetUnreadTotalQueryKey } from '@/api/generated/chats/chats';
import type { ChatMessageDto, UserResponseDTO } from '@/api/model';
import { getCheckLoginStatusQueryKey } from '@/api/generated/auth/auth';
import { CHAT_EVENTS, CHAT_SOCKET_NAMESPACE } from '@/components/chats/constants';
import type {
  ChatListPages,
  ChatMessagePages,
  MemberLeftEvent,
  PresenceUpdate,
  TypingEvent
} from '@/components/chats/types';
import {
  appendMessageToPages,
  applyIncomingMessage,
  applyMessageUpdate,
  applyPresenceUpdate,
  removeChatFromPages,
  removeChatMember,
  replaceMessageInPages
} from '@/lib/chatUtils';
import { setChatSocket } from '@/lib/chatSocket';
import { getAccessToken, refreshAccessToken } from '@/lib/authSession';
import { clearTyping, markTyping, resetTyping } from '@/lib/chatTyping';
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
    if (!getAccessToken()) return;

    const socket = io(`${import.meta.env.VITE_BACKEND_URL ?? ''}${CHAT_SOCKET_NAMESPACE}`, {
      // Read on every (re)connect, so a reconnect uses the latest access token
      auth: (send) => send({ token: getAccessToken() }),
      transports: ['websocket']
    });
    setChatSocket(socket);

    // The server drops a socket whose token has expired ("io server
    // disconnect", which socket.io doesn't retry). Refresh the token and
    // reconnect once; the flag resets after a successful connect.
    let retriedAfterRefresh = false;
    socket.on('connect', () => {
      retriedAfterRefresh = false;
    });
    socket.on('disconnect', (reason: string) => {
      if (reason !== 'io server disconnect' || retriedAfterRefresh) return;
      retriedAfterRefresh = true;
      void refreshAccessToken().then((token) => {
        if (token) socket.connect();
      });
    });
    const me = () => queryClient.getQueryData<UserResponseDTO>(getCheckLoginStatusQueryKey())?.id;
    const refreshUnreadTotal = () =>
      void queryClient.invalidateQueries({ queryKey: getGetUnreadTotalQueryKey() });
    const updateChatLists = (
      update: (pages: ChatListPages | undefined) => ChatListPages | undefined
    ) => queryClient.setQueriesData<ChatListPages>({ queryKey: getGetChatsQueryKey() }, update);

    socket.on(CHAT_EVENTS.messageNew, (message: ChatMessageDto) => {
      queryClient.setQueryData<ChatMessagePages>(getChatMessagesQueryKey(message.chatId), (pages) =>
        appendMessageToPages(pages, message)
      );

      // Update the loaded chat lists in place rather than refetching them.
      // A list that doesn't hold this chat yet is refetched instead.
      const myId = me();
      for (const [key, pages] of queryClient.getQueriesData<ChatListPages>({
        queryKey: getGetChatsQueryKey()
      })) {
        const updated = applyIncomingMessage(pages, message, myId);
        if (updated) queryClient.setQueryData(key, updated);
        else void queryClient.invalidateQueries({ queryKey: key, exact: true });
      }

      if (message.author) clearTyping(message.chatId, message.author.id);
      if (message.author?.id !== myId) refreshUnreadTotal();
    });

    socket.on(CHAT_EVENTS.messageUpdated, (message: ChatMessageDto) => {
      queryClient.setQueryData<ChatMessagePages>(getChatMessagesQueryKey(message.chatId), (pages) =>
        replaceMessageInPages(pages, message)
      );
      updateChatLists((pages) => applyMessageUpdate(pages, message));
      // A deleted message may have been unread, so recount both badges
      if (message.deleted) {
        void queryClient.invalidateQueries({ queryKey: getGetChatsQueryKey() });
        refreshUnreadTotal();
      }
    });

    socket.on(CHAT_EVENTS.memberLeft, ({ chatId, userId }: MemberLeftEvent) => {
      if (userId === me()) {
        // We left (maybe from another tab): drop the chat everywhere
        updateChatLists((pages) => removeChatFromPages(pages, chatId));
        queryClient.removeQueries({ queryKey: getChatMessagesQueryKey(chatId) });
        refreshUnreadTotal();
      } else {
        updateChatLists((pages) => removeChatMember(pages, chatId, userId));
        clearTyping(chatId, userId);
      }
    });

    socket.on(CHAT_EVENTS.typing, ({ chatId, userId }: TypingEvent) => {
      markTyping(chatId, userId);
    });

    socket.on(CHAT_EVENTS.chatNew, () => {
      void queryClient.invalidateQueries({ queryKey: getGetChatsQueryKey() });
      refreshUnreadTotal();
    });

    socket.on(CHAT_EVENTS.presenceUpdate, (update: PresenceUpdate) => {
      updateChatLists((pages) => applyPresenceUpdate(pages, update));
    });

    return () => {
      setChatSocket(null);
      resetTyping();
      socket.disconnect();
    };
  }, [queryClient]);
};
