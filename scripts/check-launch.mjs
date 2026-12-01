#!/usr/bin/env node
/**
 * Launch gate (npm run check:launch): run before the site goes live. It is expected to FAIL until
 * the client has supplied everything; it is not part of `npm run qa`.
 *
 *   1. Dentist sign-off (V2 integration request #14): no built page may contain `data-review-pending`,
 *      i.e. a clinical page whose `signedOff` is still false.
 *   2. Placeholders: no bracketed placeholder ("[Name]", "[lender]"…), example.com address or
 *      all-zero phone/PIN left in the visible text, links or meta tags of a built page.
 *
 *   node scripts/check-launch.mjs [--dist dist]
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const distArg = args.includes('--dist') ? args[args.indexOf('--dist') + 1] : 'dist';
const dist = resolve(root, distArg);
if (!existsSync(join(dist, 'index.html'))) {
  console.error(`check-launch: no build in ${distArg}/. Run npm run build first.`);
  process.exit(1);
}

/** Internal pages that never go to patients. */
const INTERNAL = /^(styleguide|v3-preview|admin)\//;

const PLACEHOLDERS = [
  { name: 'bracketed placeholder', re: /\[(?:[A-Z\u0900-\u097F][^\]\n]{0,60}|x|[a-z][a-z ]{2,30}|[A-Z]-0{3,})\]/g },
  { name: 'example.com', re: /\b[\w.-]*example\.com\b/g },
  { name: 'all-zero phone', re: /\+?91[\s-]?0{5}[\s-]?0{4,5}\d?/g },
  { name: 'placeholder PIN', re: /\b000000\b/g },
];

const walk = (dir, out = []) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (p.endsWith('.html')) out.push(p);
  }
  return out;
};

const unsigned = [];
const found = new Map(); // "kind: match" → Set(pages)

for (const file of walk(dist)) {
  const rel = relative(dist, file).split('\\').join('/');
  if (INTERNAL.test(rel)) continue;
  const page = '/' + rel.replace(/index\.html$/, '');
  const html = readFileSync(file, 'utf8');
  if (html.includes('data-review-pending')) unsigned.push(page);
  // Visible text + attributes people or search engines see (links, meta, alt), not scripts/styles/templates.
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<template[\s\S]*?<\/template>/gi, ' ');
  for (const { name, re } of PLACEHOLDERS) {
    for (const m of text.matchAll(re)) {
      const key = `${name}: ${m[0]}`;
      if (!found.has(key)) found.set(key, new Set());
      found.get(key).add(page);
    }
  }
}

let failed = false;
if (unsigned.length) {
  failed = true;
  console.error(`✗ ${unsigned.length} page(s) not yet signed off by the reviewing dentist (data-review-pending):`);
  for (const p of unsigned.sort()) console.error(`    ${p}`);
  console.error('');
}
if (found.size) {
  failed = true;
  console.error(`✗ ${found.size} placeholder value(s) still on patient pages (CLIENT inputs, progress.md):`);
  for (const [key, pages] of [...found].sort()) {
    const list = [...pages].sort();
    console.error(`    ${key}  (${list.length} page${list.length > 1 ? 's' : ''}: ${list.slice(0, 4).join(', ')}${list.length > 4 ? ', …' : ''})`);
  }
}
if (failed) process.exit(1);
console.log('✓ Launch check passed: every clinical page is signed off and no placeholders remain.');
