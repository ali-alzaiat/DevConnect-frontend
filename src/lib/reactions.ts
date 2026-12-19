import type { ReactionSummaryDto, ReactionType } from '@/api/model';

/** Order reactions appear in, everywhere */
export const REACTION_TYPES: ReactionType[] = ['LIKE', 'INSIGHTFUL', 'FIRE'];

export const emptyReactionSummary = (): ReactionSummaryDto => ({
  counts: { LIKE: 0, INSIGHTFUL: 0, FIRE: 0 },
  mine: []
});

export const hasReacted = (summary: ReactionSummaryDto | undefined, type: ReactionType) =>
  !!summary?.mine.includes(type);

/**
 * The summary after the signed-in user toggles one reaction: adds it (and
 * one to its count) if they had not reacted that way, removes it otherwise.
 * Used for the optimistic update before the server answers.
 */
export const toggleReactionSummary = (
  summary: ReactionSummaryDto | undefined,
  type: ReactionType
): ReactionSummaryDto => {
  const current = summary ?? emptyReactionSummary();
  const reacted = current.mine.includes(type);
  return {
    counts: {
      ...current.counts,
      [type]: Math.max(0, current.counts[type] + (reacted ? -1 : 1))
    },
    mine: reacted ? current.mine.filter((t) => t !== type) : [...current.mine, type]
  };
};

/** Total reactions on an item, for compact displays */
export const totalReactions = (summary: ReactionSummaryDto | undefined) =>
  summary ? REACTION_TYPES.reduce((sum, type) => sum + summary.counts[type], 0) : 0;
