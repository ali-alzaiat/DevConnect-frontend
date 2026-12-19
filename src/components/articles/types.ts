import type { ArticleStatus, ListScope } from '@/api/model';

/** The tabs of the Articles page. */
export type ArticleView = 'all' | 'mine' | 'drafts' | 'scheduled';

/** What a tab asks the article list for. */
export type ArticleListQuery = { scope?: ListScope; status?: ArticleStatus };
