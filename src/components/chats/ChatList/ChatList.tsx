import clsx from 'clsx';
import type { ChatResponseDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { formatChatListTime } from '@/lib/chatUtils';

interface ChatListProps {
  chats: ChatResponseDto[];
  activeChatId: number | null;
  onSelect: (chatId: number) => void;
}

const ChatList = ({ chats, activeChatId, onSelect }: ChatListProps) => (
  <ul className="flex flex-col gap-1 overflow-y-auto" aria-label="Chats">
    {chats.map((chat) => {
      const online = !chat.isGroup && chat.members[0]?.online;
      return (
        <li key={chat.id}>
          <button
            type="button"
            onClick={() => onSelect(chat.id)}
            aria-current={chat.id === activeChatId ? 'true' : undefined}
            className={clsx(
              'w-full flex items-center gap-3 rounded-lg p-3 text-left transition-colors',
              chat.id === activeChatId ? 'bg-brand-tint' : 'hover:bg-surface-hover'
            )}
          >
            <span className="relative shrink-0">
              <InitialsAvatar
                name={chat.name}
                index={chat.id}
                className="size-10"
                textSize="text-sm"
                hideTooltip
              />
              {online && (
                <span
                  aria-label="Online"
                  className="absolute bottom-0 right-0 size-2.5 rounded-full bg-green-500 ring-2 ring-surface"
                />
              )}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium truncate">{chat.name}</span>
              <span className="block text-xs text-muted truncate">
                {chat.lastMessage?.content ?? 'No messages yet'}
              </span>
            </span>
            <span className="flex flex-col items-end gap-1 shrink-0">
              <span className="text-[10px] text-muted">
                {formatChatListTime(chat.lastMessage?.createdAt ?? chat.updatedAt)}
              </span>
              {chat.unreadCount > 0 && (
                <span className="bg-brand text-on-brand text-[10px] font-semibold rounded-full min-w-4.5 h-4.5 px-1.5 flex items-center justify-center">
                  {chat.unreadCount > 99 ? '99+' : chat.unreadCount}
                </span>
              )}
            </span>
          </button>
        </li>
      );
    })}
  </ul>
);

export default ChatList;
