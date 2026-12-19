import { useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { ArticleStatus, ListScope } from '@/api/model';
import type { ArticleListQuery, ArticleView } from '@/components/articles/types';

/** The list query behind each Articles tab. */
export const ARTICLE_VIEW_QUERY: Record<ArticleView, ArticleListQuery | undefined> = {
  all: undefined,
  mine: { scope: ListScope.mine },
  drafts: { status: ArticleStatus.DRAFT },
  scheduled: { status: ArticleStatus.SCHEDULED }
};

const readView = (params: URLSearchParams): ArticleView => {
  const status = params.get('status');
  if (status === 'drafts' || status === 'scheduled') return status;
  return params.get('scope') === ListScope.mine ? 'mine' : 'all';
};

/**
 * Keeps the Articles tab in the URL so the back button and shared links keep
 * it: ?scope=mine for "Mine and shared" (as on the other list pages) and
 * ?status=drafts or ?status=scheduled for your unpublished articles.
 */
export const useArticleView = (): [ArticleView, (view: ArticleView) => void] => {
  const [params, setParams] = useSearchParams();
  const view = readView(params);
  const setView = useCallback(
    (next: ArticleView) => {
      setParams(
        (prev) => {
          const updated = new URLSearchParams(prev);
          updated.delete('scope');
          updated.delete('status');
          if (next === 'mine') updated.set('scope', ListScope.mine);
          if (next === 'drafts' || next === 'scheduled') updated.set('status', next);
          return updated;
        },
        { replace: true }
      );
    },
    [setParams]
  );
  return [view, setView];
};
