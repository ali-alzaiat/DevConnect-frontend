// Fails the build when the production bundle grows past the limits in
// performance-budget.json. Run after `npm run build`.
//
// Sizes are gzip, which is roughly what a browser downloads.
// - initialJs / initialCss: files index.html loads before the first page shows
// - largestLazyChunk: biggest JS chunk loaded later (one route or library)
// - totalJs: every JS file in the build added together
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const root = process.cwd();
const dist = join(root, 'dist');
const budget = JSON.parse(readFileSync(join(root, 'performance-budget.json'), 'utf8')).bundle;

if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html not found. Run `npm run build` first.');
  process.exit(1);
}

const gzipKb = (file) => gzipSync(readFileSync(join(dist, file)), { level: 9 }).length / 1024;
const html = readFileSync(join(dist, 'index.html'), 'utf8');

// Everything index.html pulls in up front: the entry script, modulepreloads and stylesheets.
const initial = [...html.matchAll(/(?:src|href)="\/?(assets\/[^"]+\.(?:js|css))"/g)].map(
  (m) => m[1]
);
const initialSet = new Set(initial);
const allJs = readdirSync(join(dist, 'assets'))
  .filter((f) => f.endsWith('.js'))
  .map((f) => `assets/${f}`);

const sum = (files) => files.reduce((total, f) => total + gzipKb(f), 0);
const lazy = allJs.filter((f) => !initialSet.has(f)).map((f) => ({ f, kb: gzipKb(f) }));
const largestLazy = lazy.sort((a, b) => b.kb - a.kb)[0] ?? { f: '(none)', kb: 0 };

const rows = [
  ['initialJsKb', 'JS loaded on first visit', sum(initial.filter((f) => f.endsWith('.js')))],
  ['initialCssKb', 'CSS loaded on first visit', sum(initial.filter((f) => f.endsWith('.css')))],
  ['largestLazyChunkKb', `Largest lazy chunk (${largestLazy.f})`, largestLazy.kb],
  ['totalJsKb', `All JS (${allJs.length} files)`, sum(allJs)]
];

let failed = false;
console.log('Bundle budget (gzip KB)\n');
for (const [key, label, actual] of rows) {
  const limit = budget[key];
  const over = actual > limit;
  failed ||= over;
  const status = over ? 'OVER' : 'ok';
  console.log(
    `${status.padEnd(5)} ${label.padEnd(60)} ${actual.toFixed(1).padStart(7)} / ${String(limit).padStart(4)}`
  );
}

if (failed) {
  console.error(
    '\nThe bundle is over budget. Open bundle-report/stats.html to see what grew. ' +
      'If the growth is intended, raise the limit in performance-budget.json in the same PR.'
  );
  process.exit(1);
}
console.log('\nBundle is within budget.');
