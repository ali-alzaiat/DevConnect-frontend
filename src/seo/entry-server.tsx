import { renderToString } from 'react-dom/server';
import { buildPageMeta, renderHeadTags } from './meta';
import { matchPublicPath, publicApiPath } from './publicPaths';
import { renderRobots, renderSitemap } from './sitemap';
import type { PublicPageData, PublicPageMatch, RenderedPublicPage } from './types';
import type { SitemapDto } from '@/api/model';
import PublicShell from './components/PublicShell';
import PublicPageBody from './components/PublicPageBody';

/**
 * Server-side entry for public pages, built with `vite build --ssr` and used
 * by server/server.mjs. It only renders static HTML: signed-in visitors get
 * the normal app, which replaces this markup when it starts.
 */

export type RenderOptions = {
  /** Backend base URL, for example http://localhost:3000 */
  apiUrl: string;
  /** Public site URL without a trailing slash, for example https://devconnect.app */
  siteUrl: string;
  fetch?: typeof fetch;
};

export { matchPublicPath, renderRobots };

async function loadPage(
  match: PublicPageMatch,
  { apiUrl, fetch: doFetch = fetch }: RenderOptions
): Promise<PublicPageData | null> {
  const res = await doFetch(`${apiUrl}${publicApiPath(match)}`, {
    headers: { accept: 'application/json' }
  });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`Public page API answered ${res.status}`);
  return { kind: match.kind, data: await res.json() } as PublicPageData;
}

/**
 * Renders a public page, or returns null when the path has no public version
 * or the item is private, unlisted or gone.
 */
export async function renderPublicPage(
  pathname: string,
  options: RenderOptions
): Promise<RenderedPublicPage | null> {
  const match = matchPublicPath(pathname);
  if (!match) return null;
  const page = await loadPage(match, options);
  if (!page) return null;

  const meta = buildPageMeta(page, `${options.siteUrl}${match.path}`, options.siteUrl);
  const html = renderToString(
    <PublicShell path={match.path}>
      <PublicPageBody page={page} />
    </PublicShell>
  );
  return { head: renderHeadTags(meta), html };
}

/** sitemap.xml built from the backend's list of public pages */
export async function renderSitemapXml(options: RenderOptions): Promise<string> {
  const doFetch = options.fetch ?? fetch;
  const res = await doFetch(`${options.apiUrl}/v1/public/sitemap`, {
    headers: { accept: 'application/json' }
  });
  if (!res.ok) throw new Error(`Sitemap API answered ${res.status}`);
  const { entries } = (await res.json()) as SitemapDto;
  return renderSitemap(entries, options.siteUrl);
}
