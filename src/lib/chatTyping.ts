import { TYPING_TIMEOUT_MS } from '@/components/chats/constants';

/**
 * Who is typing in which chat. Fed by the socket's `typing` events; each
 * entry expires on its own after TYPING_TIMEOUT_MS. Kept outside React Query
 * because it is short-lived UI state, not server data.
 */
const timers = new Map<number, Map<number, ReturnType<typeof setTimeout>>>();
const snapshots = new Map<number, number[]>();
const listeners = new Set<() => void>();
const EMPTY: number[] = [];

const publish = (chatId: number) => {
  const users = timers.get(chatId);
  snapshots.set(chatId, users ? [...users.keys()] : EMPTY);
  listeners.forEach((listener) => listener());
};

export const clearTyping = (chatId: number, userId: number) => {
  const users = timers.get(chatId);
  const timer = users?.get(userId);
  if (!users || timer === undefined) return;
  clearTimeout(timer);
  users.delete(userId);
  if (users.size === 0) timers.delete(chatId);
  publish(chatId);
};

export const markTyping = (chatId: number, userId: number) => {
  const users = timers.get(chatId) ?? new Map<number, ReturnType<typeof setTimeout>>();
  const existing = users.get(userId);
  if (existing !== undefined) clearTimeout(existing);
  users.set(
    userId,
    setTimeout(() => clearTyping(chatId, userId), TYPING_TIMEOUT_MS)
  );
  timers.set(chatId, users);
  if (existing === undefined) publish(chatId);
};

export const subscribeTyping = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** IDs of the people typing in a chat. The same array until it changes. */
export const getTypingUserIds = (chatId: number): number[] => snapshots.get(chatId) ?? EMPTY;

/** Clears everything, for sign-out and tests. */
export const resetTyping = () => {
  timers.forEach((users) => users.forEach((timer) => clearTimeout(timer)));
  timers.clear();
  snapshots.clear();
  listeners.forEach((listener) => listener());
};
