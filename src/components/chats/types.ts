import type { InfiniteData } from '@tanstack/react-query';
import type { MessagePageDto } from '@/api/model';

/** Payload of the `presence:update` socket event. */
export interface PresenceUpdate {
  userId: number;
  online: boolean;
}

/** Payload of the `chat:new` socket event. */
export interface ChatCreatedEvent {
  chatId: number;
}

/** Cached pages of a chat's messages. pages[0] holds the newest messages. */
export type ChatMessagePages = InfiniteData<MessagePageDto>;
