import { format, isThisWeek, isToday, isYesterday } from 'date-fns';
import type { ChatResponseDto, MessageResponseDto } from '@/api/model';
import type { ChatMessagePages, PresenceUpdate } from '@/components/chats/types';

/** Short timestamp for the chat list: "09:42", "Yesterday", "Mon" or "12/03/2026". */
export const formatChatListTime = (date: string | Date): string => {
  const value = new Date(date);
  if (isToday(value)) return format(value, 'HH:mm');
  if (isYesterday(value)) return 'Yesterday';
  if (isThisWeek(value)) return format(value, 'EEE');
  return format(value, 'dd/MM/yyyy');
};

/** Timestamp shown under a message bubble. */
export const formatMessageTime = (date: string | Date): string => {
  const value = new Date(date);
  return isToday(value) ? format(value, 'HH:mm') : format(value, 'dd MMM, HH:mm');
};

/**
 * Adds a message to the newest page of a chat's cached messages.
 * Skips it if it is already there, since the sender gets the message both
 * from the REST response and from the socket.
 */
export const appendMessageToPages = (
  pages: ChatMessagePages | undefined,
  message: MessageResponseDto
): ChatMessagePages | undefined => {
  if (!pages || pages.pages.length === 0) return pages;
  const exists = pages.pages.some((page) => page.data.some((m) => m.id === message.id));
  if (exists) return pages;

  const [newest, ...older] = pages.pages;
  return {
    ...pages,
    pages: [{ ...newest, data: [...newest.data, message] }, ...older]
  };
};

/** Flattens cached pages into one list, oldest message first. */
export const flattenMessagePages = (pages: ChatMessagePages | undefined): MessageResponseDto[] =>
  pages ? [...pages.pages].reverse().flatMap((page) => page.data) : [];

/** Applies a presence change to every chat that has that user as a member. */
export const applyPresenceUpdate = (
  chats: ChatResponseDto[] | undefined,
  update: PresenceUpdate
): ChatResponseDto[] | undefined =>
  chats?.map((chat) =>
    chat.members.some((member) => member.id === update.userId)
      ? {
          ...chat,
          members: chat.members.map((member) =>
            member.id === update.userId ? { ...member, online: update.online } : member
          )
        }
      : chat
  );

/** Status line under the chat header. */
export const getChatStatus = (chat: ChatResponseDto): string => {
  if (chat.isGroup) {
    const online = chat.members.filter((member) => member.online).length;
    const total = chat.members.length + 1;
    return online > 0 ? `${total} members, ${online} online` : `${total} members`;
  }
  return chat.members[0]?.online ? 'Online' : 'Offline';
};
