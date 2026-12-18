/** Socket.IO events on the backend's `/chat` namespace. */
export const CHAT_EVENTS = {
  messageNew: 'message:new',
  chatNew: 'chat:new',
  presenceUpdate: 'presence:update'
} as const;

export const CHAT_SOCKET_NAMESPACE = '/chat';

export const MESSAGES_PAGE_SIZE = 30;
