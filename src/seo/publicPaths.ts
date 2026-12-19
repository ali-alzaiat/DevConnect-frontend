import type { PublicPageKind, PublicPageMatch } from './types';

const SEGMENT_TO_KIND: Record<string, PublicPageKind> = {
  articles: 'article',
  snippets: 'snippet',
  projects: 'project',
  users: 'profile'
};

const KIND_TO_API: Record<PublicPageKind, string> = {
  article: 'articles',
  snippet: 'snippets',
  project: 'projects',
  profile: 'users'
};

/**
 * Matches the app routes that have a public, server-rendered version:
 * /articles/:id, /snippets/:id, /projects/:id and /users/:id.
 * Ignores a trailing slash; anything else returns null.
 */
export function matchPublicPath(pathname: string): PublicPageMatch | null {
  const match = /^\/(articles|snippets|projects|users)\/(\d{1,10})\/?$/.exec(pathname);
  if (!match) return null;
  const id = Number(match[2]);
  if (!Number.isSafeInteger(id) || id < 1) return null;
  return { kind: SEGMENT_TO_KIND[match[1]], id, path: `/${match[1]}/${id}` };
}

/** The backend endpoint that serves a public page's data */
export function publicApiPath({ kind, id }: Pick<PublicPageMatch, 'kind' | 'id'>): string {
  return `/v1/public/${KIND_TO_API[kind]}/${id}`;
}
