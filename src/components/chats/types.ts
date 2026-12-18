import type { InfiniteData } from '@tanstack/react-query';
import type { ChatPageDto, MessagePageDto } from '@/api/model';

/** Payload of the `presence:update` socket event. */
export interface PresenceUpdate {
  userId: number;
  online: boolean;
}

/** Payload of the `chat:member-left` socket event. */
export interface MemberLeftEvent {
  chatId: number;
  userId: number;
}

/** Payload of the `typing` socket event. */
export interface TypingEvent {
  chatId: number;
  userId: number;
}

/** Payload of the `chat:new` socket event. */
export interface ChatCreatedEvent {
  chatId: number;
}

/** Cached pages of a chat's messages. pages[0] holds the newest messages. */
export type ChatMessagePages = InfiniteData<MessagePageDto>;

/** Cached pages of the chat list. pages[0] holds the most recently active chats. */
export type ChatListPages = InfiniteData<ChatPageDto>;
