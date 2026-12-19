import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { FollowStateDto } from '@/api/model';
import { cn } from '@/lib/utils';

type FollowButtonProps = {
  isFollowing: boolean;
  onToggle: (isFollowing: boolean) => Promise<FollowStateDto>;
  pending?: boolean;
  /** What is being followed, for the screen reader label, e.g. "Sara" or "#react" */
  label: string;
  size?: 'sm' | 'default';
  className?: string;
};

/**
 * Follow / Following toggle. While following, hovering or focusing shows
 * "Unfollow" so the click's effect is clear before it happens.
 */
const FollowButton = ({
  isFollowing,
  onToggle,
  pending = false,
  label,
  size = 'default',
  className
}: FollowButtonProps) => {
  const [hover, setHover] = useState(false);

  const handleClick = async () => {
    try {
      await onToggle(isFollowing);
    } catch {
      toast.error(isFollowing ? "Couldn't unfollow. Try again." : "Couldn't follow. Try again.");
    }
  };

  return (
    <Button
      type="button"
      size={size}
      variant={isFollowing ? 'outline' : 'default'}
      aria-pressed={isFollowing}
      aria-label={`${isFollowing ? 'Unfollow' : 'Follow'} ${label}`}
      disabled={pending}
      onClick={handleClick}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      className={cn(
        'min-w-[6.5rem]',
        isFollowing && hover && 'border-destructive/40 text-destructive hover:text-destructive',
        className
      )}
    >
      {isFollowing ? <Check /> : <Plus />}
      {isFollowing ? (hover ? 'Unfollow' : 'Following') : 'Follow'}
    </Button>
  );
};

export default FollowButton;
