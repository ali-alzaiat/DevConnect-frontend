import { useEffect, useState } from 'react';
import { MessagesSquare } from 'lucide-react';
import Header from '../general/header';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import EmptyContent from '@/components/general/EmptyContent';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import { useCheckLoginStatus } from '@/api/generated/auth/auth';
import { useGetChats } from '@/api/generated/chats/chats';
import { useChatMessages } from '@/hooks/api/useChatMessages';
import { useSendChatMessage } from '@/hooks/api/useSendChatMessage';
import { useMarkChatRead } from '@/hooks/api/useMarkChatRead';
import { flattenMessagePages } from '@/lib/chatUtils';
import ChatList from './ChatList/ChatList';
import ChatConversation from './ChatConversation/ChatConversation';
import NewChatDialog from './NewChatDialog/NewChatDialog';

const Chats = () => {
  const { data: user } = useCheckLoginStatus();
  const { data: chats = [], isLoading, isError } = useGetChats();
  const [selectedChatId, setSelectedChatId] = useState<number | null>(null);
  const [newChatOpen, setNewChatOpen] = useState(false);

  // Default to the most recent chat until the user picks one
  const activeChat = chats.find((chat) => chat.id === selectedChatId) ?? chats[0] ?? null;
  const activeChatId = activeChat?.id ?? null;

  const messagesQuery = useChatMessages(activeChatId);
  const { mutate: sendMessage, isPending: isSending } = useSendChatMessage();
  const { mutate: markRead } = useMarkChatRead();

  // Opening a chat (or receiving a message in the open chat) clears its badge
  const activeUnread = activeChat?.unreadCount ?? 0;
  useEffect(() => {
    if (activeChatId !== null && activeUnread > 0) markRead({ id: activeChatId });
  }, [activeChatId, activeUnread, markRead]);

  const header = (
    <>
      <Breadcrumbs items={[{ label: 'Chats' }]} />
      <Header
        title="Chats"
        description="Message your teammates in real time."
        buttonText="New chat"
        onClickHandler={() => setNewChatOpen(true)}
      />
      <NewChatDialog
        open={newChatOpen}
        onOpenChange={setNewChatOpen}
        currentUserId={user?.id}
        onCreated={(chat) => setSelectedChatId(chat.id)}
      />
    </>
  );

  if (isLoading) {
    return (
      <div className="chats-container flex flex-col h-full">
        {header}
        <CustomSpinner />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="chats-container flex flex-col h-full">
        {header}
        <EmptyContent
          title="Something went wrong"
          description="Failed to load chats. Please try again later."
        />
      </div>
    );
  }

  return (
    <div className="chats-container flex flex-col h-full">
      {header}
      {chats.length === 0 || !activeChat ? (
        <EmptyContent
          icon={<MessagesSquare />}
          title="No chats yet"
          description="Start a conversation with a teammate."
        />
      ) : (
        <div className="flex flex-1 min-h-0 gap-4 px-3 pb-4">
          <aside className="w-72 shrink-0 flex flex-col">
            <ChatList chats={chats} activeChatId={activeChatId} onSelect={setSelectedChatId} />
          </aside>
          <ChatConversation
            key={activeChat.id}
            chat={activeChat}
            messages={flattenMessagePages(messagesQuery.data)}
            currentUserId={user?.id}
            isLoading={messagesQuery.isLoading}
            isError={messagesQuery.isError}
            hasOlder={messagesQuery.hasNextPage}
            isLoadingOlder={messagesQuery.isFetchingNextPage}
            onLoadOlder={() => void messagesQuery.fetchNextPage()}
            isSending={isSending}
            onSend={(content) => sendMessage({ id: activeChat.id, data: { content } })}
          />
        </div>
      )}
    </div>
  );
};

export default Chats;
