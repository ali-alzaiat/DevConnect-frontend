import { BookmarkType } from '@/api/model';

export type ReadingListTab = 'all' | BookmarkType;

export const PAGE_SIZE = 20;

/** Reads the tab (?type=article|snippet) and page (?page=2) from the URL. */
export const parseReadingListParams = (params: URLSearchParams) => {
  const type = params.get('type');
  const tab: ReadingListTab =
    type === BookmarkType.article || type === BookmarkType.snippet ? type : 'all';
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1);
  return { tab, page };
};
