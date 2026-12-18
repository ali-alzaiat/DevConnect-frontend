import { useCallback, useRef, useSyncExternalStore } from 'react';
import { CHAT_EVENTS, TYPING_THROTTLE_MS } from '@/components/chats/constants';
import { emitChatEvent } from '@/lib/chatSocket';
import { getTypingUserIds, subscribeTyping } from '@/lib/chatTyping';

const NO_ONE: number[] = [];

/** IDs of the people currently typing in a chat. */
export const useTypingUserIds = (chatId: number | null): number[] =>
  useSyncExternalStore(subscribeTyping, () =>
    chatId === null ? NO_ONE : getTypingUserIds(chatId)
  );

/**
 * Returns a function to call on every keystroke. It tells the chat's other
 * members that the user is typing, at most once every TYPING_THROTTLE_MS.
 */
export const useNotifyTyping = (chatId: number | null) => {
  const lastSent = useRef({ chatId, at: 0 });
  return useCallback(() => {
    if (chatId === null) return;
    const now = Date.now();
    const last = lastSent.current;
    if (last.chatId === chatId && now - last.at < TYPING_THROTTLE_MS) return;
    lastSent.current = { chatId, at: now };
    emitChatEvent(CHAT_EVENTS.typing, { chatId });
  }, [chatId]);
};
