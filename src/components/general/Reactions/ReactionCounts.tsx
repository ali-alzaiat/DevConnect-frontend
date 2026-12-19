import type { ReactionSummaryDto } from '@/api/model';
import { REACTION_TYPES, hasReacted } from '@/lib/reactions';
import { cn } from '@/lib/utils';
import { REACTION_META } from './constants';

type ReactionCountsProps = {
  reactions?: ReactionSummaryDto;
  className?: string;
};

/**
 * Read-only reaction counts for cards and rows. Reactions nobody added are
 * left out, and the ones the signed-in user added are tinted.
 */
const ReactionCounts = ({ reactions, className }: ReactionCountsProps) => {
  const shown = REACTION_TYPES.filter((type) => (reactions?.counts[type] ?? 0) > 0);
  if (!reactions || shown.length === 0) return null;

  const description = shown
    .map((type) => `${reactions.counts[type]} ${REACTION_META[type].label.toLowerCase()}`)
    .join(', ');

  return (
    <span
      className={cn('inline-flex items-center gap-2 tabular-nums', className)}
      title={description}
    >
      <span className="sr-only">Reactions: {description}</span>
      {shown.map((type) => {
        const Icon = REACTION_META[type].icon;
        return (
          <span
            key={type}
            aria-hidden="true"
            className={cn(
              'inline-flex items-center gap-0.5',
              hasReacted(reactions, type) && 'text-primary'
            )}
          >
            <Icon className="size-3.5" />
            {reactions.counts[type]}
          </span>
        );
      })}
    </span>
  );
};

export default ReactionCounts;
