import type { ReactionSummaryDto } from '@/api/model';
import { useToggleReaction, type ReactionTarget } from '@/hooks/api/useToggleReaction';
import { REACTION_TYPES, hasReacted } from '@/lib/reactions';
import { cn } from '@/lib/utils';
import { REACTION_META } from './constants';

type ReactionBarProps = {
  target: ReactionTarget;
  id: number;
  reactions?: ReactionSummaryDto;
  className?: string;
};

/**
 * One toggle button per reaction with its count, for detail pages. Clicking
 * shows the change at once; the server confirms in the background.
 */
const ReactionBar = ({ target, id, reactions, className }: ReactionBarProps) => {
  const { toggle } = useToggleReaction(target, id);

  return (
    <div role="group" aria-label="Reactions" className={cn('flex flex-wrap gap-2', className)}>
      {REACTION_TYPES.map((type) => {
        const { label, icon: Icon } = REACTION_META[type];
        const active = hasReacted(reactions, type);
        const count = reactions?.counts[type] ?? 0;
        return (
          <button
            key={type}
            type="button"
            aria-pressed={active}
            aria-label={`${label}, ${count} ${count === 1 ? 'reaction' : 'reactions'}`}
            title={active ? `Remove ${label.toLowerCase()}` : label}
            onClick={() => toggle(type, reactions)}
            className={cn(
              'inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm tabular-nums transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
              active
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'bg-background text-muted-foreground hover:border-foreground/25 hover:text-foreground'
            )}
          >
            <Icon aria-hidden="true" className={cn('size-4', active && 'fill-current/20')} />
            <span className="font-medium">{label}</span>
            <span className={cn(active ? 'text-primary' : 'text-foreground/70')}>{count}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ReactionBar;
