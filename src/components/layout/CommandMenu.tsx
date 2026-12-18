import { useState } from 'react';
import { useNavigate } from 'react-router';
import { CodeXml, Moon, Plus, Search, Settings2, Sun, UserRound } from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator
} from '../ui/command';
import { useResolvedTheme } from '@/hooks/useResolvedTheme';
import { createItems, peopleNav, workspaceNav } from './constants';

type CommandMenuProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Jump anywhere or start something new from the keyboard (Ctrl K or ⌘K). */
const CommandMenu = ({ open, onOpenChange }: CommandMenuProps) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const { resolved, toggle } = useResolvedTheme();

  const run = (action: () => void) => {
    onOpenChange(false);
    setQuery('');
    action();
  };

  const trimmed = query.trim();

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Search DevConnect"
      description="Jump to a page, create something, or search everything."
      showCloseButton={false}
    >
      <CommandInput
        placeholder="Jump to a page or search everything"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>Nothing matches. Press Enter on a search below.</CommandEmpty>
        {trimmed && (
          <CommandGroup heading="Search">
            <CommandItem
              value={`search ${trimmed}`}
              onSelect={() => run(() => navigate(`/explore?q=${encodeURIComponent(trimmed)}`))}
            >
              <Search />
              Search everything for “{trimmed}”
            </CommandItem>
          </CommandGroup>
        )}
        <CommandGroup heading="Go to">
          {[...workspaceNav, ...peopleNav].map((item) => (
            <CommandItem key={item.path} onSelect={() => run(() => navigate(item.path))}>
              <item.icon />
              {item.name}
            </CommandItem>
          ))}
          <CommandItem onSelect={() => run(() => navigate('/profile'))}>
            <UserRound />
            Profile
          </CommandItem>
          <CommandItem onSelect={() => run(() => navigate('/settings'))}>
            <Settings2 />
            Preferences
          </CommandItem>
          <CommandItem onSelect={() => run(() => navigate('/settings/developer'))}>
            <CodeXml />
            Developer settings
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Create">
          {createItems.map((item) => (
            <CommandItem
              key={item.path}
              value={`new ${item.name}`}
              onSelect={() => run(() => navigate(item.path))}
            >
              <Plus />
              New {item.name.toLowerCase()}
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Appearance">
          <CommandItem onSelect={() => run(toggle)}>
            {resolved === 'dark' ? <Sun /> : <Moon />}
            {resolved === 'dark' ? 'Use light theme' : 'Use dark theme'}
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};

export default CommandMenu;
