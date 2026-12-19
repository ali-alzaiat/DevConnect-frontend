import { describe, expect, it } from 'vitest';
import { commentCountLabel, mergeReplies, nextPageOf, uniqueById } from './commentUtils';
import type { CommentReplyDto } from '@/api/model';

const reply = (id: number): CommentReplyDto => ({
  id,
  body: `r${id}`,
  author: { id: 1, name: 'Ada' },
  parentId: 1,
  createdAt: '2026-12-18T10:00:00Z',
  editedAt: null,
  deleted: false,
  canEdit: false,
  canDelete: false
});

describe('commentUtils', () => {
  it('uniqueById keeps the first copy of each id, in order', () => {
    expect(
      uniqueById([
        [{ id: 3 }, { id: 2 }],
        [{ id: 2 }, { id: 1 }]
      ])
    ).toEqual([{ id: 3 }, { id: 2 }, { id: 1 }]);
  });

  it('nextPageOf stops at the last page', () => {
    expect(nextPageOf({ page: 1, totalPages: 3 })).toBe(2);
    expect(nextPageOf({ page: 3, totalPages: 3 })).toBeUndefined();
    expect(nextPageOf({ page: 1, totalPages: 0 })).toBeUndefined();
  });

  it('commentCountLabel pluralises', () => {
    expect(commentCountLabel(1)).toBe('1 comment');
    expect(commentCountLabel(0)).toBe('0 comments');
    expect(commentCountLabel(12)).toBe('12 comments');
  });

  it('mergeReplies puts loaded pages after the preview without repeats', () => {
    const merged = mergeReplies(
      [reply(1), reply(2), reply(3)],
      [[reply(1), reply(2), reply(3), reply(4)]]
    );
    expect(merged.map((r) => r.id)).toEqual([1, 2, 3, 4]);
  });
});
