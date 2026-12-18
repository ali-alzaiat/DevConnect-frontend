import { useRef } from 'react';
import clsx from 'clsx';
import type { ChatResponseDto } from '@/api/model';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { useOnVisible } from '@/hooks/useOnVisible';
import { formatChatListTime } from '@/lib/chatUtils';

interface ChatListProps {
  chats: ChatResponseDto[];
  activeChatId: number | null;
  onSelect: (chatId: number) => void;
  /** Show only avatars and unread badges, to give the conversation more room. */
  collapsed?: boolean;
  /** More chats exist past the end of the list. */
  hasMore?: boolean;
  isLoadingMore?: boolean;
  /** Called when the user scrolls to the end of the list. */
  onLoadMore?: () => void;
}

const formatUnread = (count: number) => (count > 99 ? '99+' : String(count));

const ChatList = ({
  chats,
  activeChatId,
  onSelect,
  collapsed = false,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore
}: ChatListProps) => {
  const listRef = useRef<HTMLUListElement>(null);
  const endRef = useOnVisible<HTMLLIElement>(() => onLoadMore?.(), {
    enabled: hasMore && !isLoadingMore,
    root: listRef
  });

  return (
    <ul ref={listRef} className="flex flex-col gap-1 min-h-0 overflow-y-auto" aria-label="Chats">
      {chats.map((chat) => {
        const online = !chat.isGroup && chat.members[0]?.online;
        const active = chat.id === activeChatId;
        return (
          <li key={chat.id}>
            <button
              type="button"
              onClick={() => onSelect(chat.id)}
              aria-current={active ? 'true' : undefined}
              aria-label={collapsed ? chat.name : undefined}
              title={collapsed ? chat.name : undefined}
              className={clsx(
                'w-full flex items-center rounded-lg text-left transition-colors',
                collapsed ? 'justify-center p-2' : 'gap-3 p-3',
                active ? 'bg-brand-tint' : 'hover:bg-surface-hover'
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
                {collapsed && chat.unreadCount > 0 && (
                  <span
                    aria-label={`${chat.unreadCount} unread`}
                    className="absolute -top-1 -right-1 bg-brand text-on-brand text-[10px] font-semibold rounded-full min-w-4.5 h-4.5 px-1 flex items-center justify-center ring-2 ring-surface"
                  >
                    {formatUnread(chat.unreadCount)}
                  </span>
                )}
              </span>
              {!collapsed && (
                <>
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
                        {formatUnread(chat.unreadCount)}
                      </span>
                    )}
                  </span>
                </>
              )}
            </button>
          </li>
        );
      })}
      {hasMore && (
        <li ref={endRef} className="py-2">
          {isLoadingMore && <CustomSpinner />}
        </li>
      )}
    </ul>
  );
};

export default ChatList;
