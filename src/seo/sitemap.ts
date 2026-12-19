import type { SitemapEntryDto } from '@/api/model';
import { escapeHtml } from './meta';

/** sitemap.xml for the public pages, with absolute URLs on the site's own domain */
export function renderSitemap(entries: SitemapEntryDto[], siteUrl: string): string {
  const urls = entries.map(
    (entry) =>
      `  <url><loc>${escapeHtml(siteUrl + entry.path)}</loc><lastmod>${new Date(entry.lastModified).toISOString()}</lastmod></url>`
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    ''
  ].join('\n');
}

/**
 * robots.txt: crawl the public pages and the sign-in pages, keep crawlers out
 * of signed-in screens that would only show the sign-in form.
 */
export function renderRobots(siteUrl: string): string {
  return [
    'User-agent: *',
    'Disallow: /chats',
    'Disallow: /settings',
    'Disallow: /profile',
    'Disallow: /explore',
    'Disallow: /home',
    'Disallow: /reset-password',
    'Disallow: /articles$',
    'Disallow: /snippets$',
    'Disallow: /projects$',
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    ''
  ].join('\n');
}
