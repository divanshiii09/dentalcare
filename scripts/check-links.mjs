#!/usr/bin/env node
/**
 * Internal link check on the built site (npm run check:links).
 *   node scripts/check-links.mjs [--dist dist] [--strict]
 *
 * Every internal href/src in every built page must resolve to a built file, and page links must
 * end with "/" (trailingSlash: 'always'). Links to pages that V1/V2 are building on their own
 * branches (PLANNED below) are reported as "pending" instead of failing, so the check runs green on
 * this branch; after V1 and V2 are merged, run with --strict (or empty PLANNED) so they must exist.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const distArg = args.includes('--dist') ? args[args.indexOf('--dist') + 1] : 'dist';
const dist = resolve(root, distArg);
const strict = args.includes('--strict');

/** Routes owned by V1/V2 (CLAUDE.md → Versions, fixed ids). Prefix match. */
const PLANNED = [
  '/treatments/',
  '/dentists/',
  '/fees/',
  '/patient-safety/',
  '/contact/',
  '/book/',
  '/emergency/',
  '/first-visit/',
  '/faq/',
  '/about/',
  '/privacy/',
  '/terms/',
  '/grievance/',
  '/accessibility/',
  '/editorial-policy/',
  '/problems/',
  '/aftercare/',
  '/learn/',
  '/hi/fees/',
  '/hi/book/',
  '/hi/contact/',
  '/hi/emergency/',
  '/hi/privacy/',
  '/hi/treatments/',
];

if (!existsSync(join(dist, 'index.html'))) {
  console.error(`check-links: no build in ${distArg}/. Run npm run build first.`);
  process.exit(1);
}

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
};

function resolves(path) {
  const p = join(dist, decodeURIComponent(path));
  if (path.endsWith('/')) return existsSync(join(p, 'index.html'));
  return existsSync(p) && statSync(p).isFile();
}

const errors = [];
const pending = new Map();
let checked = 0;

for (const file of walk(dist)) {
  const page = '/' + relative(dist, file).replace(/index\.html$/, '');
  const html = readFileSync(file, 'utf8').replace(/<template[\s\S]*?<\/template>/gi, '');
  for (const [, attr, raw] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:|#|javascript:)/i.test(raw) || raw.startsWith('//')) continue;
    const url = new URL(raw, `http://site${page}`);
    const path = url.pathname;
    if (path.startsWith('/api/') || path.startsWith('/cdn-cgi/')) continue;
    checked++;
    const isPage = !/\.[a-z0-9]+$/i.test(path);
    if (attr === 'href' && isPage && !path.endsWith('/')) {
      errors.push(`${page}  ${raw}  (page links must end with "/")`);
      continue;
    }
    if (resolves(path)) continue;
    if (!strict && PLANNED.some((p) => path.startsWith(p))) {
      pending.set(path, (pending.get(path) ?? 0) + 1);
      continue;
    }
    errors.push(`${page}  ${raw}  (not found)`);
  }
}

if (pending.size) {
  console.log(`Pending (${pending.size} V1/V2 pages not built on this branch yet; --strict makes these errors):`);
  for (const [p, n] of [...pending].sort()) console.log(`  … ${p}  (${n} link${n > 1 ? 's' : ''})`);
  console.log('');
}
if (errors.length) {
  console.error(`✗ Broken internal links (${errors.length}):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`✓ ${checked} internal links checked in ${distArg}/, none broken.`);
