import { describe, expect, it } from 'vitest';
import { parseReadingListParams } from './readingListParams';

describe('parseReadingListParams', () => {
  it('defaults to all, page 1', () => {
    expect(parseReadingListParams(new URLSearchParams())).toEqual({ tab: 'all', page: 1 });
  });

  it('reads a valid tab and page and ignores junk', () => {
    expect(parseReadingListParams(new URLSearchParams('type=snippet&page=3'))).toEqual({
      tab: 'snippet',
      page: 3
    });
    expect(parseReadingListParams(new URLSearchParams('type=project&page=-2'))).toEqual({
      tab: 'all',
      page: 1
    });
  });
});
