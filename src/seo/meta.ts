import type { PageMeta, PublicPageData } from './types';

export const SITE_NAME = 'DevConnect';
/** Search results cut descriptions at about this length */
export const DESCRIPTION_LENGTH = 160;

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);
}

/**
 * JSON for a <script> tag. Escaping `<` keeps a title such as
 * "</script><script>…" from closing the tag early.
 */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** Plain text from Markdown, good enough for a meta description */
export function markdownToText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
    .replace(/[*_~]{1,3}([^*_~]+)[*_~]{1,3}/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Shortens text at a word boundary and adds an ellipsis when it was cut */
export function truncate(text: string, max = DESCRIPTION_LENGTH): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).replace(/[\s.,;:!?-]+$/, '')}…`;
}

const toIso = (date: string | Date) => new Date(date).toISOString();

/** Title, description, share image and schema.org data for one public page */
export function buildPageMeta(page: PublicPageData, pageUrl: string, siteUrl: string): PageMeta {
  const image = `${siteUrl}/og-image.png`;
  const person = (p: { id: number; name: string } | null) =>
    p ? { '@type': 'Person', name: p.name, url: `${siteUrl}/users/${p.id}` } : undefined;

  switch (page.kind) {
    case 'article': {
      const a = page.data;
      const description = truncate(a.description || markdownToText(a.content));
      return {
        title: a.title,
        description,
        url: pageUrl,
        image,
        ogType: 'article',
        publishedTime: toIso(a.createdAt),
        modifiedTime: toIso(a.updatedAt),
        authorName: a.author?.name,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: truncate(a.title, 110),
          description,
          datePublished: toIso(a.createdAt),
          dateModified: toIso(a.updatedAt),
          author: person(a.author),
          image,
          mainEntityOfPage: pageUrl
        }
      };
    }
    case 'snippet': {
      const s = page.data;
      const description = truncate(
        s.description || `A code snippet${s.creator ? ` by ${s.creator.name}` : ''} on DevConnect.`
      );
      return {
        title: s.name,
        description,
        url: pageUrl,
        image,
        ogType: 'article',
        publishedTime: toIso(s.createdAt),
        modifiedTime: toIso(s.updatedAt),
        authorName: s.creator?.name,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'SoftwareSourceCode',
          name: s.name,
          description,
          text: s.code,
          keywords: s.tags.join(', ') || undefined,
          dateCreated: toIso(s.createdAt),
          dateModified: toIso(s.updatedAt),
          author: person(s.creator),
          url: pageUrl
        }
      };
    }
    case 'project': {
      const p = page.data;
      const tasks = p.taskCounts.reduce((sum, c) => sum + c.count, 0);
      const description = truncate(
        p.description ||
          `A project${p.owner ? ` by ${p.owner.name}` : ''} with ${tasks} task${tasks === 1 ? '' : 's'} on DevConnect.`
      );
      return {
        title: p.title,
        description,
        url: pageUrl,
        image,
        ogType: 'website',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'CreativeWork',
          name: p.title,
          description,
          dateCreated: toIso(p.createdAt),
          dateModified: toIso(p.updatedAt),
          author: person(p.owner),
          url: pageUrl
        }
      };
    }
    case 'profile': {
      const u = page.data;
      const parts = [
        [u.articles.length, 'article'],
        [u.snippets.length, 'snippet'],
        [u.projects.length, 'project']
      ]
        .filter(([count]) => count)
        .map(([count, noun]) => `${count} ${noun}${count === 1 ? '' : 's'}`);
      const description = truncate(
        `${u.name} on DevConnect: ${parts.join(', ')} shared with other developers.`
      );
      return {
        title: u.name,
        description,
        url: pageUrl,
        image,
        ogType: 'profile',
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'ProfilePage',
          mainEntity: { '@type': 'Person', name: u.name, url: pageUrl },
          dateCreated: toIso(u.createdAt)
        }
      };
    }
  }
}

/** The <head> tags for a page: title, description, canonical, Open Graph, X and JSON-LD */
export function renderHeadTags(meta: PageMeta): string {
  const title = `${meta.title} · ${SITE_NAME}`;
  const tag = (attr: 'name' | 'property', key: string, value: string | undefined) =>
    value ? `<meta ${attr}="${key}" content="${escapeHtml(value)}" />` : '';

  return [
    `<title>${escapeHtml(title)}</title>`,
    tag('name', 'description', meta.description),
    `<link rel="canonical" href="${escapeHtml(meta.url)}" />`,
    tag('property', 'og:type', meta.ogType),
    tag('property', 'og:site_name', SITE_NAME),
    tag('property', 'og:title', meta.title),
    tag('property', 'og:description', meta.description),
    tag('property', 'og:url', meta.url),
    tag('property', 'og:image', meta.image),
    tag('property', 'og:image:width', '1200'),
    tag('property', 'og:image:height', '630'),
    tag('property', 'article:published_time', meta.publishedTime),
    tag('property', 'article:modified_time', meta.modifiedTime),
    tag('property', 'article:author', meta.authorName),
    tag('name', 'twitter:card', 'summary_large_image'),
    tag('name', 'twitter:title', meta.title),
    tag('name', 'twitter:description', meta.description),
    tag('name', 'twitter:image', meta.image),
    `<script type="application/ld+json">${jsonForScript(meta.jsonLd)}</script>`
  ]
    .filter(Boolean)
    .join('\n    ');
}
