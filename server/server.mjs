// Production server for the web app. It serves the built files in dist/ and,
// for public articles, snippets, projects and profiles, puts the page's text
// and its share tags into the HTML so search engines and link previews see
// them without running JavaScript. Also serves sitemap.xml and robots.txt.
//
//   npm run build && npm run build:server
//   SITE_URL=https://devconnect.app API_URL=http://localhost:3000 npm start
//
// No dependencies beyond Node 20+.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORT = Number(process.env.PORT ?? 4173);
const SITE_URL = (process.env.SITE_URL ?? `http://localhost:${PORT}`).replace(/\/+$/, '');
const API_URL = (process.env.API_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
const DIST = resolve(root, process.env.DIST_DIR ?? 'dist');
const SSR_ENTRY = resolve(root, process.env.SSR_ENTRY ?? 'dist-server/entry-server.js');

/** How long a rendered page or the sitemap is reused, in milliseconds */
const CACHE_MS = 60_000;

const { renderPublicPage, renderSitemapXml, renderRobots, matchPublicPath } = await import(
  pathToFileURL(SSR_ENTRY).href
);
const template = await readFile(join(DIST, 'index.html'), 'utf8');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json'
};

// Tags that a public page replaces with its own
const DEFAULT_HEAD_TAGS =
  /<title>[\s\S]*?<\/title>|<meta\s[^>]*?(?:name="description"|property="og:[^"]*"|name="twitter:[^"]*")[^>]*>/g;

const cache = new Map();
async function cached(key, produce) {
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  const value = await produce();
  cache.set(key, { value, expires: Date.now() + CACHE_MS });
  if (cache.size > 2000) cache.delete(cache.keys().next().value);
  return value;
}

const options = { apiUrl: API_URL, siteUrl: SITE_URL };

function appHtml(page) {
  if (!page) return template.replace('<!--app-head-->', '').replace('<!--app-public-->', '');
  return template
    .replace(DEFAULT_HEAD_TAGS, '')
    .replace('<!--app-head-->', page.head)
    .replace('<!--app-public-->', `<div id="public-page">${page.html}</div>`);
}

async function serveFile(res, pathname) {
  const file = normalize(join(DIST, decodeURIComponent(pathname)));
  if (!file.startsWith(DIST + '/') && file !== DIST) return false;
  try {
    const info = await stat(file);
    if (!info.isFile()) return false;
  } catch {
    return false;
  }
  const hashed = pathname.startsWith('/assets/');
  res.writeHead(200, {
    'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream',
    'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : 'public, max-age=3600'
  });
  res.end(await readFile(file));
  return true;
}

function send(res, status, type, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': type, ...headers });
  res.end(body);
}

async function handle(req, res) {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');

  if (pathname === '/robots.txt') {
    return send(res, 200, TYPES['.txt'], renderRobots(SITE_URL), {
      'Cache-Control': 'public, max-age=3600'
    });
  }
  if (pathname === '/sitemap.xml') {
    const xml = await cached('sitemap', () => renderSitemapXml(options));
    return send(res, 200, TYPES['.xml'], xml, { 'Cache-Control': 'public, max-age=300' });
  }
  if (pathname !== '/' && pathname !== '/index.html' && (await serveFile(res, pathname))) return;

  if (matchPublicPath(pathname)) {
    let page;
    try {
      page = await cached(`page:${pathname}`, () => renderPublicPage(pathname, options));
    } catch (error) {
      // Backend unreachable: serve the plain app and let it retry, without telling crawlers the page is gone
      console.error(`[seo] could not render ${pathname}:`, error.message);
      return send(res, 200, TYPES['.html'], appHtml(null), { 'Cache-Control': 'no-cache' });
    }
    if (page) {
      return send(res, 200, TYPES['.html'], appHtml(page), {
        'Cache-Control': 'public, max-age=60'
      });
    }
    // Private, unlisted or deleted: signed-in people may still open it, crawlers may not index it
    return send(res, 200, TYPES['.html'], appHtml(null), {
      'Cache-Control': 'no-cache',
      'X-Robots-Tag': 'noindex'
    });
  }

  send(res, 200, TYPES['.html'], appHtml(null), { 'Cache-Control': 'no-cache' });
}

createServer((req, res) => {
  handle(req, res).catch((error) => {
    console.error('[seo] request failed:', error);
    if (!res.headersSent) send(res, 500, TYPES['.txt'], 'Something went wrong');
    else res.end();
  });
}).listen(PORT, () => {
  console.log(`DevConnect web on http://localhost:${PORT} (site ${SITE_URL}, API ${API_URL})`);
});
