import { defaultFilter } from 'cmdk';
import type { SearchResponseDto } from '@/api/model';
import type { CommandResultGroup } from '@/components/layout/types';

/**
 * cmdk value prefix for rows that came from the server. The server already
 * matched them (with stemming and ranking), so the menu must not hide them
 * again just because the title doesn't contain the typed letters.
 */
export const SERVER_RESULT_PREFIX = 'server:';

/** Search only once the query is long enough to be worth a request. */
export const MIN_SEARCH_LENGTH = 2;

/** Hits per kind; the endpoint allows up to 20. */
export const COMMAND_SEARCH_LIMIT = 5;

/**
 * Filter for the command menu: keeps server results as they are and scores
 * everything else (pages, create actions) with cmdk's own fuzzy match.
 */
export function commandMenuFilter(value: string, search: string, keywords?: string[]): number {
  if (value.startsWith(SERVER_RESULT_PREFIX)) return 1;
  return defaultFilter(value, search, keywords);
}

function explorePath(query: string, tab: string) {
  return `/explore?q=${encodeURIComponent(query)}&tab=${tab}`;
}

function shorten(text: string | null | undefined, max = 80): string | undefined {
  const clean = text?.replace(/\s+/g, ' ').trim();
  if (!clean) return undefined;
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

/**
 * Turns the `/v1/search` response into the groups the command menu shows,
 * in the order people most often look for: articles, snippets, projects,
 * people. Kinds with no hits are left out.
 */
export function toCommandResultGroups(
  data: SearchResponseDto | undefined,
  query: string
): CommandResultGroup[] {
  if (!data) return [];

  const groups: CommandResultGroup[] = [
    {
      kind: 'article',
      heading: 'Articles',
      total: data.articles.total,
      seeAllPath: explorePath(query, 'articles'),
      items: data.articles.items.map((a) => ({
        value: `${SERVER_RESULT_PREFIX}article:${a.id}`,
        kind: 'article',
        label: a.title,
        detail: a.authorName ? `by ${a.authorName}` : shorten(a.description),
        path: `/articles/${a.id}`
      }))
    },
    {
      kind: 'snippet',
      heading: 'Snippets',
      total: data.snippets.total,
      seeAllPath: explorePath(query, 'snippets'),
      items: data.snippets.items.map((s) => ({
        value: `${SERVER_RESULT_PREFIX}snippet:${s.id}`,
        kind: 'snippet',
        label: s.name,
        detail: s.tags.length ? s.tags.slice(0, 3).join(' · ') : shorten(s.description),
        path: `/snippets/${s.id}`
      }))
    },
    {
      kind: 'project',
      heading: 'Projects',
      total: data.projects.total,
      seeAllPath: explorePath(query, 'projects'),
      items: data.projects.items.map((p) => ({
        value: `${SERVER_RESULT_PREFIX}project:${p.id}`,
        kind: 'project',
        label: p.title,
        detail: shorten(p.description),
        path: `/projects/${p.id}`
      }))
    },
    {
      kind: 'person',
      heading: 'People',
      total: data.people.total,
      seeAllPath: explorePath(query, 'users'),
      items: data.people.items.map((u) => ({
        value: `${SERVER_RESULT_PREFIX}person:${u.id}`,
        kind: 'person',
        label: u.name,
        path: `/users/${u.id}`
      }))
    }
  ];

  return groups.filter((group) => group.items.length > 0);
}
