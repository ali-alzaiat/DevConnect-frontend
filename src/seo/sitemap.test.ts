import { renderRobots, renderSitemap } from './sitemap';

describe('renderSitemap', () => {
  it('lists absolute URLs with their last change', () => {
    const xml = renderSitemap(
      [{ path: '/articles/1', lastModified: '2026-02-01T10:00:00.000Z' }],
      'https://devconnect.app'
    );
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(xml).toContain(
      '<url><loc>https://devconnect.app/articles/1</loc><lastmod>2026-02-01T10:00:00.000Z</lastmod></url>'
    );
  });
});

describe('renderRobots', () => {
  it('points crawlers at the sitemap and away from signed-in screens', () => {
    const robots = renderRobots('https://devconnect.app');
    expect(robots).toContain('Sitemap: https://devconnect.app/sitemap.xml');
    expect(robots).toContain('Disallow: /chats');
    expect(robots).toContain('Disallow: /articles$');
  });
});
