import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getInitials } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

const tones = [
  'bg-chart-1/14 text-chart-1',
  'bg-chart-2/14 text-chart-2',
  'bg-chart-3/16 text-chart-3',
  'bg-chart-4/14 text-chart-4'
];

type InitialsAvatarProps = {
  className?: string;
  textSize?: string;
  name: string;
  index: number;
  hideTooltip?: boolean;
  /** A profile picture; the initials show while it loads or if it fails. */
  src?: string | null;
};

/**
 * A person's picture, or their initials on a tint picked from their id, so a
 * person keeps one color.
 */
function InitialsAvatar({
  className,
  name,
  index,
  textSize,
  hideTooltip = false,
  src
}: InitialsAvatarProps) {
  const tone = tones[Math.abs(index) % tones.length];
  const avatar = (
    <Avatar className={cn('size-7', className)}>
      {src && <AvatarImage src={src} alt="" className="object-cover" />}
      <AvatarFallback className={cn('font-semibold', textSize || 'text-[11px]', tone)}>
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  );
  if (hideTooltip) return avatar;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex">{avatar}</span>
      </TooltipTrigger>
      <TooltipContent>{name}</TooltipContent>
    </Tooltip>
  );
}

export default InitialsAvatar;
