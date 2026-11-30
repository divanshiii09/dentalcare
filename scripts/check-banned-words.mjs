#!/usr/bin/env node
/**
 * Banned-words check (npm run check:words).
 *
 * 1. Source: every text file under src/ (the CLAUDE.md grep scans .astro/.md/.ts; this also covers
 *    .mdx, .js, .json, .yml and .html). A line is skipped if it contains `banned-words-ignore`, or if
 *    it is listed in scripts/banned-words.allow.json (exact file + line text, with a reason) — used for
 *    lines in files this version doesn't own.
 * 2. Built pages: if a build exists (dist/ or --dist <dir>), the visible text, <title>, meta
 *    description, alt and aria-label of every page. Context words ("first", "hospital", "top"…)
 *    are printed as warnings for a human to read.
 *
 * Exit 1 on any banned word. Options: --dist <dir>, --no-dist, --quiet (hide warnings).
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { REVIEW, findBanned } from './banned-words.mjs';

const root = resolve(import.meta.dirname, '..');
const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const distArg = args.includes('--dist') ? args[args.indexOf('--dist') + 1] : 'dist';
const distDir = resolve(root, distArg);
const SOURCE_EXT = /\.(astro|md|mdx|ts|tsx|js|mjs|json|ya?ml|html)$/;

const allow = JSON.parse(readFileSync(join(root, 'scripts/banned-words.allow.json'), 'utf8')).allow;

function walk(dir, test, out = []) {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, test, out);
    else if (test(p)) out.push(p);
  }
  return out;
}

const errors = [];
const warnings = [];

// 1. Source files
for (const file of walk(join(root, 'src'), (p) => SOURCE_EXT.test(p))) {
  const rel = relative(root, file);
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      if (line.includes('banned-words-ignore')) return;
      const word = findBanned(line);
      if (!word) return;
      if (allow.some((a) => a.file === rel && line.trim() === a.text.trim())) return;
      errors.push(`${rel}:${i + 1}  "${word}"  ${line.trim().slice(0, 120)}`);
    });
}

// 2. Built pages
const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

function pageText(html) {
  const attrs = [...html.matchAll(/\s(?:alt|aria-label|title)="([^"]*)"/g)].map((m) => m[1]);
  const meta = [...html.matchAll(/<meta\s+name="description"\s+content="([^"]*)"/g)].map((m) => m[1]);
  const body = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<template[\s\S]*?<\/template>/gi, ' ')
    .replace(/<[^>]+>/g, '\n');
  return decode([...attrs, ...meta, body].join('\n'));
}

let pages = 0;
if (!flag('--no-dist') && existsSync(distDir)) {
  for (const file of walk(distDir, (p) => p.endsWith('.html'))) {
    const rel = relative(distDir, file);
    if (rel.startsWith('admin/')) continue; // the CMS shell has no page copy
    pages++;
    for (const line of pageText(readFileSync(file, 'utf8')).split('\n')) {
      const text = line.trim();
      if (!text) continue;
      const word = findBanned(text);
      if (word) errors.push(`${distArg}/${rel}  "${word}"  ${text.slice(0, 120)}`);
      else {
        const review = text.match(REVIEW);
        if (review) warnings.push(`${distArg}/${rel}  "${review[0]}"  ${text.slice(0, 120)}`);
      }
    }
  }
}

if (warnings.length && !flag('--quiet')) {
  console.log(`Read in context (${warnings.length}): allowed in some sentences, banned in others (CLAUDE.md).`);
  for (const w of [...new Set(warnings)]) console.log(`  ? ${w}`);
  console.log('');
}
if (errors.length) {
  console.error(`✗ Banned words found (${errors.length}). Replacements: report §1.`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`✓ No banned words in src/${pages ? ` or in ${pages} built page(s) (${distArg}/)` : ''}.`);
