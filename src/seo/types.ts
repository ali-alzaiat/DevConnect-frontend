import type {
  PublicArticleDto,
  PublicProfileDto,
  PublicProjectDto,
  PublicSnippetDto
} from '@/api/model';

/** The kinds of page that signed-out visitors and crawlers can open */
export type PublicPageKind = 'article' | 'snippet' | 'project' | 'profile';

export type PublicPageMatch = {
  kind: PublicPageKind;
  id: number;
  /** The path as the app spells it, used for the canonical link */
  path: string;
};

export type PublicPageData =
  | { kind: 'article'; data: PublicArticleDto }
  | { kind: 'snippet'; data: PublicSnippetDto }
  | { kind: 'project'; data: PublicProjectDto }
  | { kind: 'profile'; data: PublicProfileDto };

/** What goes in <head> for one page */
export type PageMeta = {
  title: string;
  description: string;
  /** Absolute URL of the page */
  url: string;
  /** Absolute URL of the share image */
  image: string;
  ogType: 'article' | 'website' | 'profile';
  publishedTime?: string;
  modifiedTime?: string;
  authorName?: string;
  /** schema.org data for rich results */
  jsonLd: Record<string, unknown>;
};

export type RenderedPublicPage = {
  /** Tags for <head>, already escaped */
  head: string;
  /** Markup for the page body */
  html: string;
};
