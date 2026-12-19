import { Bookmark, BookmarkCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export type BookmarkToggleProps = {
  saved: boolean;
  onToggle: () => void;
  /** What is being saved, for the screen reader label, such as "article". */
  noun: string;
  /** icon: a small square button for cards. label: icon and text for detail pages. */
  variant?: 'icon' | 'label';
  disabled?: boolean;
  className?: string;
};

/** The save-for-later button. Filled when the item is on the reading list. */
const BookmarkToggle = ({
  saved,
  onToggle,
  noun,
  variant = 'icon',
  disabled,
  className
}: BookmarkToggleProps) => {
  const Icon = saved ? BookmarkCheck : Bookmark;
  const label = saved ? `Remove ${noun} from reading list` : `Save ${noun} to reading list`;

  if (variant === 'label') {
    return (
      <Button
        variant="outline"
        size="sm"
        aria-pressed={saved}
        disabled={disabled}
        onClick={onToggle}
        className={cn(saved && 'border-primary/40 text-primary hover:text-primary', className)}
      >
        <Icon className={cn(saved && 'fill-primary/15')} />
        {saved ? 'Saved' : 'Save'}
      </Button>
    );
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-pressed={saved}
      aria-label={label}
      title={saved ? 'Saved to reading list' : 'Save for later'}
      disabled={disabled}
      onClick={(event) => {
        // Cards are one big link; keep the click on the button
        event.preventDefault();
        event.stopPropagation();
        onToggle();
      }}
      className={cn(
        // Above the card's stretched link so it stays clickable
        'relative z-10 text-muted-foreground hover:text-foreground',
        saved && 'text-primary hover:text-primary',
        className
      )}
    >
      <Icon className={cn(saved && 'fill-primary/15')} />
    </Button>
  );
};

export default BookmarkToggle;
