import { describe, expect, it } from 'vitest';
import { emptyReactionSummary, toggleReactionSummary, totalReactions } from './reactions';

describe('toggleReactionSummary', () => {
  it('adds a reaction the user has not made yet', () => {
    const next = toggleReactionSummary(
      { counts: { LIKE: 2, INSIGHTFUL: 0, FIRE: 1 }, mine: ['FIRE'] },
      'LIKE'
    );
    expect(next).toEqual({ counts: { LIKE: 3, INSIGHTFUL: 0, FIRE: 1 }, mine: ['FIRE', 'LIKE'] });
  });

  it('removes a reaction the user already made', () => {
    const next = toggleReactionSummary(
      { counts: { LIKE: 3, INSIGHTFUL: 0, FIRE: 1 }, mine: ['FIRE', 'LIKE'] },
      'FIRE'
    );
    expect(next).toEqual({ counts: { LIKE: 3, INSIGHTFUL: 0, FIRE: 0 }, mine: ['LIKE'] });
  });

  it('starts from zero when the item has no summary yet', () => {
    expect(toggleReactionSummary(undefined, 'INSIGHTFUL')).toEqual({
      counts: { LIKE: 0, INSIGHTFUL: 1, FIRE: 0 },
      mine: ['INSIGHTFUL']
    });
  });

  it('never shows a negative count', () => {
    const next = toggleReactionSummary(
      { counts: { LIKE: 0, INSIGHTFUL: 0, FIRE: 0 }, mine: ['LIKE'] },
      'LIKE'
    );
    expect(next.counts.LIKE).toBe(0);
  });
});

describe('totalReactions', () => {
  it('adds up every reaction', () => {
    expect(totalReactions({ counts: { LIKE: 2, INSIGHTFUL: 1, FIRE: 4 }, mine: [] })).toBe(7);
    expect(totalReactions(emptyReactionSummary())).toBe(0);
    expect(totalReactions(undefined)).toBe(0);
  });
});
