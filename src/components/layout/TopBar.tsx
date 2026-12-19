import { Moon, Search, Sun } from 'lucide-react';
import { SidebarTrigger } from '../ui/sidebar';
import { Separator } from '../ui/separator';
import { Button } from '../ui/button';
import { Kbd, KbdGroup } from '../ui/kbd';
import { useResolvedTheme } from '@/hooks/useResolvedTheme';

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

type TopBarProps = {
  onOpenSearch: () => void;
};

/** The bar above every page: sidebar toggle, search and theme. Create buttons live on each page. */
const TopBar = ({ onOpenSearch }: TopBarProps) => {
  const { resolved, toggle } = useResolvedTheme();

  return (
    <div className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 px-3 backdrop-blur-md sm:px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-5" />
      <button
        type="button"
        onClick={onOpenSearch}
        className="flex h-9 w-full max-w-sm items-center gap-2 rounded-md border bg-muted/60 px-3 text-sm text-muted-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <Search className="size-4" />
        <span className="truncate">Search or jump to</span>
        <KbdGroup className="ml-auto hidden sm:inline-flex">
          <Kbd>{isMac ? '⌘' : 'Ctrl'}</Kbd>
          <Kbd>K</Kbd>
        </KbdGroup>
      </button>
      <div className="ml-auto flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={toggle}
          aria-label={resolved === 'dark' ? 'Use light theme' : 'Use dark theme'}
        >
          {resolved === 'dark' ? <Sun /> : <Moon />}
        </Button>
      </div>
    </div>
  );
};

export default TopBar;
