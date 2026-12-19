import {
  buildPageMeta,
  escapeHtml,
  jsonForScript,
  markdownToText,
  renderHeadTags,
  truncate
} from './meta';
import type { PublicPageData } from './types';

const site = 'https://devconnect.app';
const author = { id: 2, name: 'Sara Ali' };

const article: PublicPageData = {
  kind: 'article',
  data: {
    id: 1,
    title: 'Caching with Redis',
    description: null,
    content: '# Why cache\n\nRedis keeps **hot** reads fast. See [docs](https://redis.io).',
    author,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-02-01T00:00:00.000Z'
  }
};

describe('text helpers', () => {
  it('escapes HTML', () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe(
      '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;'
    );
  });

  it('keeps JSON from closing its script tag', () => {
    expect(jsonForScript({ t: '</script><script>' })).not.toContain('</script>');
  });

  it('turns Markdown into plain text', () => {
    expect(markdownToText('# Title\n\n- **bold** and `code`\n```js\nx()\n```\n[link](u)')).toBe(
      'Title bold and code link'
    );
  });

  it('cuts long text at a word and adds an ellipsis', () => {
    const text = 'word '.repeat(60);
    const cut = truncate(text, 40);
    expect(cut.length).toBeLessThanOrEqual(40);
    expect(cut.endsWith('word…')).toBe(true);
    expect(truncate('short')).toBe('short');
  });
});

describe('buildPageMeta', () => {
  it('describes an article from its body when it has no description', () => {
    const meta = buildPageMeta(article, `${site}/articles/1`, site);
    expect(meta.description).toBe('Why cache Redis keeps hot reads fast. See docs.');
    expect(meta.ogType).toBe('article');
    expect(meta.image).toBe(`${site}/og-image.png`);
    expect(meta.jsonLd).toMatchObject({
      '@type': 'Article',
      author: { name: 'Sara Ali', url: `${site}/users/2` }
    });
  });

  it('describes a project by its task count when it has no description', () => {
    const meta = buildPageMeta(
      {
        kind: 'project',
        data: {
          id: 5,
          title: 'Board',
          description: null,
          owner: author,
          taskCounts: [
            { status: 'TO_DO', count: 2 },
            { status: 'DONE', count: 1 }
          ],
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z'
        }
      },
      `${site}/projects/5`,
      site
    );
    expect(meta.description).toBe('A project by Sara Ali with 3 tasks on DevConnect.');
  });

  it('sums up a profile', () => {
    const link = { id: 1, title: 'x', updatedAt: '2026-01-01T00:00:00.000Z' };
    const meta = buildPageMeta(
      {
        kind: 'profile',
        data: {
          ...author,
          createdAt: '2025-06-01T00:00:00.000Z',
          articles: [link, link],
          snippets: [link],
          projects: []
        }
      },
      `${site}/users/2`,
      site
    );
    expect(meta.description).toBe(
      'Sara Ali on DevConnect: 2 articles, 1 snippet shared with other developers.'
    );
    expect(meta.ogType).toBe('profile');
  });
});

describe('renderHeadTags', () => {
  it('writes title, canonical, Open Graph and X tags, escaped', () => {
    const meta = buildPageMeta(
      { ...article, data: { ...article.data, title: 'A <b> & "quotes"' } } as PublicPageData,
      `${site}/articles/1`,
      site
    );
    const head = renderHeadTags(meta);
    expect(head).toContain('<title>A &lt;b&gt; &amp; &quot;quotes&quot; · DevConnect</title>');
    expect(head).toContain(`<link rel="canonical" href="${site}/articles/1" />`);
    expect(head).toContain('<meta property="og:type" content="article" />');
    expect(head).toContain('<meta name="twitter:card" content="summary_large_image" />');
    expect(head).toContain('<meta property="article:author" content="Sara Ali" />');
    expect(head).toContain('<script type="application/ld+json">');
    expect(head).not.toContain('<b>');
  });
});
