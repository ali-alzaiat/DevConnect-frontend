import type { Socket } from 'socket.io-client';

/**
 * The app's one chat socket, set by useChatSocket while the user is signed
 * in. Components send events through emitChatEvent instead of opening
 * their own connection.
 */
let current: Socket | null = null;

export const setChatSocket = (socket: Socket | null) => {
  current = socket;
};

/** Sends an event if the chat socket is connected; otherwise does nothing. */
export const emitChatEvent = (event: string, payload: unknown) => {
  current?.emit(event, payload);
};
