import { useState } from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import { toast } from 'sonner';
import { useFindPeople } from '@/api/generated/chats/chats';
import type { ChatResponseDto } from '@/api/model';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { CustomSpinner } from '@/components/general/CustomSpinner';
import InitialsAvatar from '@/components/general/InitialsAvatar';
import { useCreateChat } from '@/hooks/api/useCreateChat';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

interface NewChatDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (chat: ChatResponseDto) => void;
}

const NewChatDialog = ({ open, onOpenChange, onCreated }: NewChatDialogProps) => {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Map<number, string>>(new Map());
  const [groupName, setGroupName] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const { data, isLoading } = useFindPeople(
    { q: debouncedSearch || undefined, limit: 20 },
    { query: { enabled: open } }
  );
  const { mutateAsync: createChat, isPending } = useCreateChat();

  // The server leaves out the current user
  const users = data ?? [];
  const isGroup = selected.size > 1;
  const canCreate = selected.size > 0 && (!isGroup || groupName.trim().length > 0);

  const reset = () => {
    setSearch('');
    setSelected(new Map());
    setGroupName('');
  };

  const toggle = (id: number, name: string) => {
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(id)) next.delete(id);
      else next.set(id, name);
      return next;
    });
  };

  const submit = async () => {
    try {
      const chat = await createChat({
        data: {
          memberIds: [...selected.keys()],
          ...(isGroup ? { name: groupName.trim() } : {})
        }
      });
      onCreated(chat);
      reset();
      onOpenChange(false);
    } catch {
      toast.error("Couldn't start the chat. Try again.");
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New chat</DialogTitle>
          <DialogDescription>
            Pick one person for a direct chat, or several for a group.
          </DialogDescription>
        </DialogHeader>
        <Input
          placeholder="Search people by name"
          aria-label="Search people"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <ul className="max-h-64 overflow-y-auto flex flex-col gap-1" aria-label="People">
          {isLoading ? (
            <CustomSpinner />
          ) : users.length === 0 ? (
            <li className="text-sm text-muted-foreground p-2">No people found.</li>
          ) : (
            users.map((user) => {
              const isSelected = selected.has(user.id);
              return (
                <li key={user.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggle(user.id, user.name)}
                    className={clsx(
                      'w-full flex items-center gap-3 rounded-lg p-2 text-left transition-colors',
                      isSelected ? 'bg-primary/10' : 'hover:bg-accent'
                    )}
                  >
                    <InitialsAvatar
                      name={user.name}
                      index={user.id}
                      className="size-8"
                      hideTooltip
                    />
                    <span className="min-w-0 flex-1 text-sm font-medium truncate">{user.name}</span>
                    {isSelected && <Check className="size-4 text-primary" />}
                  </button>
                </li>
              );
            })
          )}
        </ul>
        {isGroup && (
          <Input
            placeholder="Group name"
            aria-label="Group name"
            value={groupName}
            maxLength={100}
            onChange={(e) => setGroupName(e.target.value)}
          />
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={!canCreate || isPending} onClick={submit}>
            {isGroup ? 'Create group' : 'Start chat'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NewChatDialog;
