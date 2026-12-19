import { describe, expect, it } from 'vitest';
import { BookmarkType } from '@/api/model';
import { withBookmark } from './useBookmark';

describe('withBookmark', () => {
  const ids = { articleIds: [1, 2], snippetIds: [5] };

  it('adds a saved item to the front of its list once', () => {
    expect(withBookmark(ids, BookmarkType.article, 2, true).articleIds).toEqual([2, 1]);
    expect(withBookmark(ids, BookmarkType.snippet, 9, true)).toEqual({
      articleIds: [1, 2],
      snippetIds: [9, 5]
    });
  });

  it('removes an item and works before the list has loaded', () => {
    expect(withBookmark(ids, BookmarkType.article, 1, false).articleIds).toEqual([2]);
    expect(withBookmark(undefined, BookmarkType.snippet, 3, true)).toEqual({
      articleIds: [],
      snippetIds: [3]
    });
  });
});
