#!/usr/bin/env node
/**
 * Word budget (npm run check:budget): CLAUDE.md → "Scan first, read only if you want to".
 * Counts the words each built page shows by default and compares them with its budget:
 *
 *   home (/, /hi/) ≤ 300 · /treatments/<id>/, /problems/<id>/, /aftercare/<id>/ (+ /hi/) ≤ 250 ·
 *   legal pages exempt (privacy, terms, grievance, accessibility, editorial-policy, + /hi/) ·
 *   every other page ≤ 300. Internal pages (/styleguide/, /v3-preview/, /admin/, /desk/) are skipped.
 *
 * What counts: what a phone (360 px) shows inside <main>, so the utility bar, header, footer, sticky
 * action bar and skip link never count, and content shown only from a breakpoint up
 * (`hidden md:block`) doesn't either (`md:hidden` content does). Inside <main> these are left out:
 * <script>, <style>, <noscript>, <template>, <svg>, <select>; anything with the `hidden` attribute,
 * `sr-only`, a base `hidden` or `max-*:hidden` class; a closed <details> (its <summary> counts); a
 * closed <dialog>. On /fees/ and /hi/fees/ the fee table doesn't count but the text around it does:
 * table cells, the phone version of the table (a `md:hidden` list) and anything inside
 * `data-fee-table` are left out. A word is any whitespace-separated run with a letter or digit in
 * it, the same for English and Hindi ("·", "—", "।" alone are not words).
 *
 * Also lists headings over 6 words and red boxes with more than 3 bullets (legal pages exempt, as
 * they are from the budget). Headings are checked even inside a closed <details>. A red box is an element
 * with the base classes `border-emergency` + `bg-emergency-tint` (V2's "Call us now" boxes, HelpBox,
 * Note), or any element marked `data-red-box`.
 *
 *   node scripts/check-budget.mjs [--dist dist] [--strict]
 *
 * Warning mode by default (exit 0). --strict exits 1 when a page is over budget, a heading is over
 * 6 words or a red box has more than 3 bullets (used by `npm run qa`).
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export const LIMITS = { heading: 6, redBoxBullets: 3 };
const INTERNAL = /^\/(styleguide|v3-preview|admin|desk)\//;
const LEGAL = /^\/(hi\/)?(privacy|terms|grievance|accessibility|editorial-policy)\/$/;
const CLINICAL = /^\/(hi\/)?(treatments|problems|aftercare)\/[^/]+\/$/;
const HOME = /^\/(hi\/)?$/;
const FEES = /^\/(hi\/)?fees\/$/;

/** Budget for a page path, or null (exempt). */
export function budgetFor(path) {
  if (LEGAL.test(path)) return null;
  if (HOME.test(path)) return 300;
  if (CLINICAL.test(path)) return 250;
  return 300;
}

// ---------------------------------------------------------------------------------------------
// A small HTML tree builder: enough for Astro's well-formed output (no dependency).
// ---------------------------------------------------------------------------------------------
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'textarea', 'title']);
const INLINE = new Set([
  'a', 'abbr', 'b', 'bdi', 'bdo', 'cite', 'code', 'data', 'dfn', 'em', 'i', 'kbd', 'mark', 'q', 's', 'samp',
  'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'var', 'label', 'output', 'wbr',
]);
const SKIP = new Set(['script', 'style', 'noscript', 'template', 'svg', 'head', 'title', 'textarea', 'select', 'iframe', 'object']);

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', middot: '·', rsquo: '’', lsquo: '‘', hellip: '…', rupee: '₹' };
const decode = (s) =>
  s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITIES[e.toLowerCase()] ?? m;
  });

function parseAttrs(src) {
  const attrs = {};
  for (const m of src.matchAll(/([^\s"'>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    attrs[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return attrs;
}

export function parseHtml(html) {
  const doc = { tag: '#root', attrs: {}, children: [] };
  const stack = [doc];
  const re = /<!--[\s\S]*?-->|<![^>]*>|<\/([a-zA-Z][\w:-]*)\s*>|<([a-zA-Z][\w:-]*)((?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'>]+))?)*)\s*(\/?)>/g;
  let last = 0;
  let m;
  const text = (s) => s && stack.at(-1).children.push({ tag: '#text', text: decode(s) });
  while ((m = re.exec(html))) {
    text(html.slice(last, m.index));
    last = re.lastIndex;
    if (m[1]) {
      const tag = m[1].toLowerCase();
      const i = stack.findLastIndex((n) => n.tag === tag);
      if (i > 0) stack.length = i;
    } else if (m[2]) {
      const tag = m[2].toLowerCase();
      const node = { tag, attrs: parseAttrs(m[3] ?? ''), children: [] };
      stack.at(-1).children.push(node);
      if (RAW.has(tag)) {
        const end = html.toLowerCase().indexOf(`</${tag}`, last);
        const stop = end < 0 ? html.length : end;
        node.children.push({ tag: '#text', text: decode(html.slice(last, stop)) });
        re.lastIndex = last = end < 0 ? html.length : html.indexOf('>', end) + 1;
      } else if (!VOID.has(tag) && !m[4]) {
        stack.push(node);
      }
    }
  }
  text(html.slice(last));
  return doc;
}

// ---------------------------------------------------------------------------------------------
// Visibility and text
// ---------------------------------------------------------------------------------------------
const classes = (n) => (n.attrs?.class ?? '').split(/\s+/).filter(Boolean);

/** Hidden on a 360 px screen regardless of <details>: skipped tags, `hidden`, sr-only, base/max-* `hidden`, closed <dialog>. */
function hiddenByDefault(n) {
  if (SKIP.has(n.tag)) return true;
  if (n.attrs && 'hidden' in n.attrs) return true;
  const c = classes(n);
  if (c.includes('sr-only') || c.includes('hidden') || c.some((x) => /^max-(sm|md|lg|xl|2xl):hidden$/.test(x))) return true;
  if (n.tag === 'dialog' && !('open' in n.attrs)) return true;
  return false;
}

/**
 * Visible text of a node. Closed <details> contribute only their <summary> unless opts.allDetails.
 * opts.feeTables: leave out fee tables (cells, the md:hidden phone list, data-fee-table).
 */
export function visibleText(node, opts = {}) {
  const out = [];
  const walk = (n) => {
    if (n.tag === '#text') return out.push(n.text);
    if (n.tag === 'br') return out.push(' ');
    if (n.tag === 'input' && /^(submit|button|reset)$/i.test(n.attrs.type ?? '')) return out.push(` ${n.attrs.value ?? ''} `);
    if (n.tag !== '#root' && hiddenByDefault(n)) return;
    if (opts.feeTables && isFeeTable(n)) return;
    const block = !INLINE.has(n.tag);
    if (block) out.push(' ');
    const closed = n.tag === 'details' && !('open' in n.attrs) && !opts.allDetails;
    for (const c of n.children) if (!closed || c.tag === 'summary') walk(c);
    if (block) out.push(' ');
  };
  walk(node);
  return out.join('');
}

const isFeeTable = (n) =>
  n.tag === 'td' || n.tag === 'th' || 'data-fee-table' in n.attrs || ((n.tag === 'ul' || n.tag === 'ol') && classes(n).includes('md:hidden'));

export const countWords = (s) => s.split(/[\s\u00a0]+/).filter((t) => /[\p{L}\p{N}]/u.test(t)).length;
const squash = (s) => s.replace(/[\s\u00a0]+/g, ' ').trim();

/** Depth-first search; `visit` returns true to stop descending. Hidden subtrees are skipped. */
function find(node, test, out = []) {
  for (const c of node.children ?? []) {
    if (c.tag === '#text' || hiddenByDefault(c)) continue;
    if (test(c)) out.push(c);
    find(c, test, out);
  }
  return out;
}

const isRedBox = (n) => {
  if (n.attrs && 'data-red-box' in n.attrs) return true;
  const c = classes(n);
  return c.includes('bg-emergency-tint') && c.includes('border-emergency');
};

/** Measures one page. */
export function measure(html, path) {
  const doc = parseHtml(html);
  const main = find(doc, (n) => n.tag === 'main')[0] ?? find(doc, (n) => n.tag === 'body')[0] ?? doc;
  const words = countWords(visibleText(main, { feeTables: FEES.test(path) }));
  if (LEGAL.test(path)) return { words, headings: [], redBoxes: [] };
  const headings = find(main, (n) => /^h[1-6]$/.test(n.tag))
    .map((h) => ({ tag: h.tag, text: squash(visibleText(h, { allDetails: true })) }))
    .map((h) => ({ ...h, words: countWords(h.text) }))
    .filter((h) => h.words > LIMITS.heading);
  const redBoxes = find(main, isRedBox)
    .map((box) => {
      const bullets = find(box, (n) => n.tag === 'li').length;
      const label = squash(visibleText(find(box, (n) => /^h[1-6]$/.test(n.tag))[0] ?? box, { allDetails: true })).slice(0, 60);
      return { label, bullets };
    })
    .filter((b) => b.bullets > LIMITS.redBoxBullets);
  return { words, headings, redBoxes };
}

// ---------------------------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------------------------
const walkDir = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkDir(p, out);
    else if (name === 'index.html' || name === '404.html') out.push(p);
  }
  return out;
};

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename);
if (isMain) {
  const root = resolve(import.meta.dirname, '..');
  const args = process.argv.slice(2);
  const strict = args.includes('--strict');
  const distArg = args.includes('--dist') ? args[args.indexOf('--dist') + 1] : 'dist';
  const dist = resolve(root, distArg);
  if (!existsSync(join(dist, 'index.html'))) {
    console.error(`check-budget: no build in ${distArg}/. Run npm run build first.`);
    process.exit(1);
  }
  const rows = [];
  const longHeadings = [];
  const longBoxes = [];
  for (const file of walkDir(dist)) {
    const rel = relative(dist, file).split('\\').join('/');
    const path = rel === '404.html' ? '/404/' : `/${rel.replace(/index\.html$/, '')}`;
    if (INTERNAL.test(path)) continue;
    const r = measure(readFileSync(file, 'utf8'), path);
    const budget = budgetFor(path);
    rows.push({ path, words: r.words, budget, over: budget !== null && r.words > budget });
    for (const h of r.headings) longHeadings.push({ path, ...h });
    for (const b of r.redBoxes) longBoxes.push({ path, ...b });
  }
  rows.sort((a, b) => a.path.localeCompare(b.path));

  const w = Math.max(4, ...rows.map((r) => r.path.length));
  console.log(`${'Page'.padEnd(w)}  Words  Budget`);
  console.log(`${'-'.repeat(w)}  -----  ------`);
  for (const r of rows) {
    const budget = r.budget === null ? 'exempt' : String(r.budget);
    console.log(`${r.path.padEnd(w)}  ${String(r.words).padStart(5)}  ${budget.padStart(6)}${r.over ? `  ✗ over by ${r.words - r.budget}` : ''}`);
  }
  const over = rows.filter((r) => r.over);
  console.log('');
  console.log(`${rows.length} page(s); ${over.length} over budget; ${rows.filter((r) => r.budget === null).length} exempt (legal).`);

  if (longHeadings.length) {
    console.log(`\nHeadings over ${LIMITS.heading} words (${longHeadings.length}):`);
    for (const h of longHeadings) console.log(`  ${h.path}  ${h.tag} (${h.words}): ${h.text}`);
  }
  if (longBoxes.length) {
    console.log(`\nRed boxes with more than ${LIMITS.redBoxBullets} bullets (${longBoxes.length}):`);
    for (const b of longBoxes) console.log(`  ${b.path}  ${b.bullets} bullets: ${b.label}`);
  }

  const failed = over.length + longHeadings.length + longBoxes.length > 0;
  if (failed && strict) {
    console.error('\n✗ check:budget --strict: shorten the pages, headings or red boxes listed above (CLAUDE.md → Scan first).');
    process.exit(1);
  }
  console.log(failed ? '\n⚠ Warning only (run with --strict to fail).' : '\n✓ Every page is within its word budget.');
}
