/** Socket.IO events on the backend's `/chat` namespace. */
export const CHAT_EVENTS = {
  messageNew: 'message:new',
  chatNew: 'chat:new',
  presenceUpdate: 'presence:update',
  messageUpdated: 'message:updated',
  memberLeft: 'chat:member-left',
  typing: 'typing'
} as const;

export const CHAT_SOCKET_NAMESPACE = '/chat';

export const MESSAGES_PAGE_SIZE = 30;

export const CHATS_PAGE_SIZE = 30;

/** Send "is typing" at most this often while the user types. */
export const TYPING_THROTTLE_MS = 3000;

/** Hide "is typing" this long after the last typing event. */
export const TYPING_TIMEOUT_MS = 5000;

/** Start loading older messages when the view is this close to the top. */
export const LOAD_OLDER_THRESHOLD_PX = 300;

/** localStorage key that remembers whether the chat list is collapsed. */
export const CHAT_LIST_COLLAPSED_KEY = 'chats.listCollapsed';
