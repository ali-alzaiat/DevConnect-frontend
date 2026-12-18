import { format, isThisWeek, isToday, isYesterday } from 'date-fns';
import type { ChatResponseDto, ChatMessageDto } from '@/api/model';
import type { ChatListPages, ChatMessagePages, PresenceUpdate } from '@/components/chats/types';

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
  message: ChatMessageDto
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

/** Swaps an edited or deleted message into a chat's cached messages. */
export const replaceMessageInPages = (
  pages: ChatMessagePages | undefined,
  message: ChatMessageDto
): ChatMessagePages | undefined =>
  pages && {
    ...pages,
    pages: pages.pages.map((page) => ({
      ...page,
      data: page.data.map((m) => (m.id === message.id ? message : m))
    }))
  };

/** Text for a message preview in the chat list. */
export const getMessagePreview = (message: ChatMessageDto | null | undefined): string => {
  if (!message) return 'No messages yet';
  return message.deleted ? 'Message deleted' : message.content;
};

/** Flattens cached pages into one list, oldest message first. */
export const flattenMessagePages = (pages: ChatMessagePages | undefined): ChatMessageDto[] =>
  pages ? [...pages.pages].reverse().flatMap((page) => page.data) : [];

/** Applies `update` to every chat in every cached page of the chat list. */
const mapChatPages = (
  pages: ChatListPages,
  update: (chat: ChatResponseDto) => ChatResponseDto
): ChatListPages => ({
  ...pages,
  pages: pages.pages.map((page) => ({ ...page, data: page.data.map(update) }))
});

/** Flattens the chat list pages, dropping any chat that appears twice. */
export const flattenChatPages = (pages: ChatListPages | undefined): ChatResponseDto[] => {
  if (!pages) return [];
  const seen = new Set<number>();
  return pages.pages
    .flatMap((page) => page.data)
    .filter((chat) => !seen.has(chat.id) && seen.add(chat.id));
};

/** Applies a presence change to every chat that has that user as a member. */
export const applyPresenceUpdate = (
  pages: ChatListPages | undefined,
  update: PresenceUpdate
): ChatListPages | undefined =>
  pages &&
  mapChatPages(pages, (chat) =>
    chat.members.some((member) => member.id === update.userId)
      ? {
          ...chat,
          members: chat.members.map((member) =>
            member.id === update.userId ? { ...member, online: update.online } : member
          )
        }
      : chat
  );

/** Sets one chat's unread count, e.g. to 0 after marking it read. */
export const setChatUnreadCount = (
  pages: ChatListPages | undefined,
  chatId: number,
  unreadCount: number
): ChatListPages | undefined =>
  pages && mapChatPages(pages, (chat) => (chat.id === chatId ? { ...chat, unreadCount } : chat));

/**
 * Moves the chat a new message belongs to to the top of the list, with the
 * message as its preview. Messages from others add one unread.
 * Returns null when that chat isn't loaded, so the caller can refetch instead.
 */
export const applyIncomingMessage = (
  pages: ChatListPages | undefined,
  message: ChatMessageDto,
  currentUserId: number | undefined
): ChatListPages | null => {
  if (!pages || pages.pages.length === 0) return null;
  const chat = pages.pages.flatMap((page) => page.data).find((c) => c.id === message.chatId);
  if (!chat) return null;
  // The sender also receives their own message over the socket; count it once
  if (chat.lastMessage?.id === message.id) return pages;

  const fromSomeoneElse = message.author?.id !== currentUserId;
  const updated: ChatResponseDto = {
    ...chat,
    lastMessage: message,
    updatedAt: message.createdAt,
    unreadCount: chat.unreadCount + (fromSomeoneElse ? 1 : 0)
  };
  const [first, ...rest] = pages.pages.map((page) => ({
    ...page,
    data: page.data.filter((c) => c.id !== message.chatId)
  }));
  return { ...pages, pages: [{ ...first, data: [updated, ...first.data] }, ...rest] };
};

/** Updates a chat's preview when its last message was edited or deleted. */
export const applyMessageUpdate = (
  pages: ChatListPages | undefined,
  message: ChatMessageDto
): ChatListPages | undefined =>
  pages &&
  mapChatPages(pages, (chat) =>
    chat.lastMessage?.id === message.id ? { ...chat, lastMessage: message } : chat
  );

/** Drops a chat from every cached page, e.g. after leaving it. */
export const removeChatFromPages = (
  pages: ChatListPages | undefined,
  chatId: number
): ChatListPages | undefined =>
  pages && {
    ...pages,
    pages: pages.pages.map((page) => ({
      ...page,
      data: page.data.filter((chat) => chat.id !== chatId)
    }))
  };

/** Removes someone who left from a chat's member list. */
export const removeChatMember = (
  pages: ChatListPages | undefined,
  chatId: number,
  userId: number
): ChatListPages | undefined =>
  pages &&
  mapChatPages(pages, (chat) =>
    chat.id === chatId
      ? { ...chat, members: chat.members.filter((member) => member.id !== userId) }
      : chat
  );

/** "Sara is typing...", "Sara and Omar are typing..." or "3 people are typing...". */
export const formatTyping = (names: string[]): string | null => {
  if (names.length === 0) return null;
  if (names.length === 1) return `${names[0]} is typing...`;
  if (names.length === 2) return `${names[0]} and ${names[1]} are typing...`;
  return `${names.length} people are typing...`;
};

/** Status line under the chat header. */
export const getChatStatus = (chat: ChatResponseDto): string => {
  if (chat.isGroup) {
    const online = chat.members.filter((member) => member.online).length;
    const total = chat.members.length + 1;
    return online > 0 ? `${total} members, ${online} online` : `${total} members`;
  }
  return chat.members[0]?.online ? 'Online' : 'Offline';
};
