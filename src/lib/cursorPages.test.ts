import { describe, expect, it } from 'vitest';
import { cursorPageOptions, flattenPages, totalFromPages } from './cursorPages';

const page = (ids: number[], nextCursor: string | null, total?: number) => ({
  data: ids.map((id) => ({ id })),
  meta: { limit: 2, nextCursor, ...(total === undefined ? {} : { total }) }
});

describe('cursorPages', () => {
  it('asks for the next page with the last nextCursor', () => {
    expect(cursorPageOptions.getNextPageParam(page([1, 2], 'abc'))).toBe('abc');
    expect(cursorPageOptions.getNextPageParam(page([3], null))).toBeUndefined();
  });

  it('flattens loaded pages in order and reads the total from the first', () => {
    const data = {
      pages: [page([1, 2], 'abc', 3), page([3], null)],
      pageParams: [undefined, 'abc']
    };
    expect(flattenPages(data).map((item) => item.id)).toEqual([1, 2, 3]);
    expect(totalFromPages(data)).toBe(3);
    expect(flattenPages(undefined)).toEqual([]);
    expect(totalFromPages(undefined)).toBeUndefined();
  });
});
