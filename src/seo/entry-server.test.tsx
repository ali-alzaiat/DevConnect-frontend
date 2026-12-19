import { renderPublicPage, renderSitemapXml } from './entry-server';

const site = 'https://devconnect.app';

const jsonResponse = (status: number, body?: unknown) =>
  new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' }
  });

const snippet = {
  id: 3,
  name: 'useDebounce',
  description: 'Wait for typing to stop',
  code: 'const x = <T,>(v: T) => v;',
  tags: ['react'],
  creator: { id: 2, name: 'Sara' },
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-02T00:00:00.000Z'
};

describe('renderPublicPage', () => {
  it('renders a public snippet with its tags and escaped code', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(200, snippet));
    const page = await renderPublicPage('/snippets/3', {
      apiUrl: 'http://api',
      siteUrl: site,
      fetch
    });

    expect(fetch).toHaveBeenCalledWith('http://api/v1/public/snippets/3', expect.anything());
    expect(page?.head).toContain('<title>useDebounce · DevConnect</title>');
    expect(page?.html).toContain('<h1');
    expect(page?.html).toContain('useDebounce');
    expect(page?.html).toContain('#<!-- -->react');
    expect(page?.html).toContain('&lt;T,&gt;');
    expect(page?.html).toContain('href="/login?redirectTo=%2Fsnippets%2F3"');
  });

  it('does not render raw HTML from an article body', async () => {
    const fetch = vi.fn().mockResolvedValue(
      jsonResponse(200, {
        id: 1,
        title: 'T',
        description: null,
        content: 'Hi <script>alert(1)</script> **there**',
        author: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      })
    );
    const page = await renderPublicPage('/articles/1', {
      apiUrl: 'http://api',
      siteUrl: site,
      fetch
    });
    expect(page?.html).not.toContain('<script>');
    expect(page?.html).toContain('<strong>there</strong>');
  });

  it('returns null for items that are not public', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(404));
    await expect(
      renderPublicPage('/projects/9', { apiUrl: 'http://api', siteUrl: site, fetch })
    ).resolves.toBeNull();
  });

  it('returns null without calling the API for other paths', async () => {
    const fetch = vi.fn();
    await expect(
      renderPublicPage('/chats', { apiUrl: 'http://api', siteUrl: site, fetch })
    ).resolves.toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('throws when the API fails, so the server can fall back to the plain app', async () => {
    const fetch = vi.fn().mockResolvedValue(jsonResponse(500));
    await expect(
      renderPublicPage('/users/2', { apiUrl: 'http://api', siteUrl: site, fetch })
    ).rejects.toThrow('500');
  });
});

describe('renderSitemapXml', () => {
  it('builds sitemap.xml from the API list', async () => {
    const fetch = vi.fn().mockResolvedValue(
      jsonResponse(200, {
        entries: [{ path: '/users/2', lastModified: '2026-01-01T00:00:00.000Z' }]
      })
    );
    const xml = await renderSitemapXml({ apiUrl: 'http://api', siteUrl: site, fetch });
    expect(xml).toContain('<loc>https://devconnect.app/users/2</loc>');
  });
});
