#!/usr/bin/env node
/**
 * Checks the Decap CMS setup (src/components/features/cms/, served at /admin/ when the `cms` flag is on) against the repository.
 *
 *   node scripts/check-cms-config.mjs                 # this repository
 *   node scripts/check-cms-config.mjs --root <dir>    # another tree (e.g. an extracted branch)
 *
 * Fails (exit 1) when:
 *   - config.yml does not parse, or a required collection is missing;
 *   - a collection folder or file is missing on disk (Hindi `src/content/<name>/hi` folders and
 *     `src/data/clinic.json` may not exist yet: warning only);
 *   - a relation widget points to an unknown collection, or names fields that collection lacks;
 *   - a field name is not a string, a field name repeats, or a `pattern` regex does not compile;
 *   - admin.html does not load Decap from an exact version (no ^, ~, ranges or "latest");
 *   - an existing content file uses a key the CMS fields do not declare (the CMS must be able
 *     to round-trip every key real content uses). Checked recursively through objects and lists;
 *   - an existing value would block or be lost on save: a required field is missing, a value fails
 *     the field's `pattern`, a select value is not one of its options, or a relation points to an
 *     entry that does not exist;
 *   - select options differ from the TypeScript lists they copy (concernKeys, diagramKeys,
 *     problemKeys, stepIconKeys, contentIcons, firstAidIds, learn `audience`); skipped with a warning when the
 *     source is not in the tree.
 *
 * Depends only on Node 24 and the `yaml` package.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parse } from 'yaml';

/** `--root <dir>` / `--root=<dir>` checks another tree; default: this repository. */
function rootArg(argv) {
  const i = argv.findIndex((a) => a === '--root' || a.startsWith('--root='));
  if (i === -1) return resolve(import.meta.dirname, '..');
  const value = argv[i].includes('=') ? argv[i].slice('--root='.length) : argv[i + 1];
  if (!value) {
    console.error('✗ --root needs a directory.');
    process.exit(1);
  }
  return resolve(value);
}
const root = rootArg(process.argv.slice(2));
if (!existsSync(root) || !statSync(root).isDirectory()) {
  console.error(`✗ --root: ${root} is not a directory.`);
  process.exit(1);
}
const configPath = join(root, 'src/components/features/cms/config.yml');
const indexPath = join(root, 'src/components/features/cms/admin.html');

const REQUIRED_COLLECTIONS = ['dentists', 'treatments', 'problems', 'aftercare', 'learn', 'settings'];
/** Paths that may legitimately be missing until other work lands. */
const MAY_BE_MISSING = [/^src\/content\/[^/]+\/hi$/, /^src\/data\/clinic\.json$/];

const errors = [];
const warnings = [];
const error = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);
const rel = (p) => relative(root, p) || '.';

// ---------------------------------------------------------------------------
// 1. Parse config.yml (anchors, aliases and `<<` merge keys resolved, as Decap does)
// ---------------------------------------------------------------------------
let config;
try {
  config = parse(readFileSync(configPath, 'utf8'), { merge: true, maxAliasCount: -1, prettyErrors: true });
} catch (e) {
  console.error(`✗ ${rel(configPath)} could not be read or parsed:\n${e.message}`);
  process.exit(1);
}

const collections = Array.isArray(config?.collections) ? config.collections : [];
if (!config?.backend?.name) error('config.yml: `backend.name` is missing.');
if (!config?.media_folder) error('config.yml: global `media_folder` is missing (Decap requires it).');
if (collections.length === 0) error('config.yml: no collections defined.');

const byName = new Map();
for (const c of collections) {
  if (!c?.name) {
    error('config.yml: a collection has no `name`.');
    continue;
  }
  if (byName.has(c.name)) error(`config.yml: collection name "${c.name}" is used twice.`);
  byName.set(c.name, c);
}
for (const name of REQUIRED_COLLECTIONS) {
  if (!byName.has(name)) error(`config.yml: required collection "${name}" is missing.`);
}

/** Top-level field list of a collection (folder collection, or the first file of a files collection). */
const topFields = (c) => c.fields ?? c.files?.[0]?.fields ?? [];

// ---------------------------------------------------------------------------
// 2. Field checks: names, patterns, relations
// ---------------------------------------------------------------------------
function checkFields(fields, where) {
  if (!Array.isArray(fields)) return;
  const seen = new Set();
  for (const f of fields) {
    const here = `${where} → ${f?.name ?? '(no name)'}`;
    if (typeof f?.name !== 'string' || f.name === '') {
      error(`${where}: field name ${JSON.stringify(f?.name)} must be a non-empty string (quote numbers, e.g. name: '0').`);
    } else if (seen.has(f.name)) {
      error(`${where}: field name "${f.name}" is used twice.`);
    } else {
      seen.add(f.name);
    }

    if (f?.pattern !== undefined) {
      if (!Array.isArray(f.pattern) || f.pattern.length < 2 || typeof f.pattern[1] !== 'string') {
        error(`${here}: pattern must be [regex, "error message"].`);
      } else {
        try {
          new RegExp(f.pattern[0]); // Decap compiles it exactly like this: no flags.
        } catch (e) {
          error(`${here}: pattern does not compile: ${e.message}`);
        }
      }
    }

    if (f?.widget === 'relation') {
      const target = byName.get(f.collection);
      if (!f.collection || !target) {
        error(`${here}: relation points to unknown collection "${f.collection}".`);
      } else {
        const targetNames = new Set(topFields(target).map((t) => t.name));
        const refs = [...(f.search_fields ?? []), ...(f.display_fields ?? [])];
        if (f.value_field && !/^\{\{.+\}\}$/.test(f.value_field)) refs.push(f.value_field);
        for (const ref of refs) {
          const head = String(ref).replace(/^\{\{|\}\}$/g, '').split('.')[0];
          if (!targetNames.has(head)) error(`${here}: relation field "${ref}" is not a field of "${f.collection}".`);
        }
        if (!f.value_field) error(`${here}: relation has no value_field.`);
        if (!Array.isArray(f.search_fields) || f.search_fields.length === 0) error(`${here}: relation has no search_fields.`);
      }
    }

    if (f?.fields) checkFields(f.fields, here);
    if (f?.field) checkFields([f.field], here);
    if (f?.types) checkFields(f.types, here);
  }
}

for (const c of collections) {
  if (c.fields) checkFields(c.fields, `collection "${c.name}"`);
  for (const file of c.files ?? []) checkFields(file.fields, `collection "${c.name}" / file "${file.name}"`);
}

// ---------------------------------------------------------------------------
// 3. Decap version pin in admin.html
// ---------------------------------------------------------------------------
let decapVersion = null;
if (!existsSync(indexPath)) {
  error(`${rel(indexPath)} is missing.`);
} else {
  const html = readFileSync(indexPath, 'utf8');
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
  const decap = scripts.filter((src) => /decap-cms/.test(src));
  if (decap.length !== 1) {
    error(`${rel(indexPath)}: expected exactly one Decap CMS <script>, found ${decap.length}.`);
  } else {
    const m = decap[0].match(/decap-cms@([^/]+)\//);
    decapVersion = m?.[1] ?? null;
    if (!decapVersion) error(`${rel(indexPath)}: Decap script "${decap[0]}" has no version (use decap-cms@X.Y.Z).`);
    else if (!/^\d+\.\d+\.\d+$/.test(decapVersion)) {
      error(`${rel(indexPath)}: Decap version "${decapVersion}" is not an exact version (no ^, ~, ranges or "latest").`);
    }
  }
  const others = scripts.filter((src) => !/decap-cms/.test(src) && /^(https?:)?\/\//.test(src));
  if (others.length) error(`${rel(indexPath)}: unexpected third-party scripts: ${others.join(', ')}`);
}

// ---------------------------------------------------------------------------
// 4. Folders/files exist, every key used in real content is declared, and every value
//    can be saved unchanged
// ---------------------------------------------------------------------------
const isAllowedMissing = (p) => MAY_BE_MISSING.some((re) => re.test(p));

/** Entry ids (file names without extension) of each folder collection, for relation checks. */
const slugsOf = new Map();
for (const c of collections) {
  const dir = c.folder && join(root, c.folder);
  const ext = `.${c.extension ?? 'md'}`;
  slugsOf.set(
    c.name,
    new Set(dir && existsSync(dir) && statSync(dir).isDirectory()
      ? readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => f.slice(0, -ext.length))
      : []),
  );
}

const optionValues = (f) => (f.options ?? []).map((o) => (o !== null && typeof o === 'object' ? o.value : o));
const isEmptyValue = (v) => v === undefined || v === null || v === '' || (Array.isArray(v) && v.length === 0);
const NEVER_REQUIRED = new Set(['hidden', 'boolean']);

/** Check one value against its field: pattern, select options, relation target. */
function checkValue(value, f, path, file) {
  if (isEmptyValue(value)) return;
  if (Array.isArray(f.pattern) && typeof value === 'string' && !new RegExp(f.pattern[0]).test(value)) {
    error(`${file}: "${path}" fails the CMS rule (${f.pattern[1]}): ${JSON.stringify(value.slice(0, 80))}`);
  }
  if ((f.widget === 'boolean' && typeof value !== 'boolean') || (f.widget === 'number' && typeof value !== 'number')) {
    error(`${file}: "${path}" should be a ${f.widget} but is ${JSON.stringify(value)}.`);
  }
  if (f.widget === 'select') {
    const allowed = optionValues(f);
    for (const v of Array.isArray(value) ? value : [value]) {
      if (!allowed.includes(v)) error(`${file}: "${path}" value ${JSON.stringify(v)} is not one of the CMS options (it would be lost on save).`);
    }
  }
  if (f.widget === 'relation' && f.value_field === '{{slug}}' && slugsOf.has(f.collection)) {
    for (const v of Array.isArray(value) ? value : [value]) {
      if (!slugsOf.get(f.collection).has(String(v))) error(`${file}: "${path}" points to "${v}", which is not an entry of "${f.collection}".`);
    }
  }
}

/** Walk `data` against `fields`: undeclared keys, missing required fields, and value checks. */
function checkEntry(data, fields, where, file, body) {
  if (data === null || typeof data !== 'object' || Array.isArray(data)) return;
  const declared = new Map(fields.map((f) => [String(f.name), f]));
  for (const f of fields) {
    const name = String(f.name);
    const path = where ? `${where}.${name}` : name;
    const value = name === 'body' && body !== undefined && where === '' ? body.trim() : data[name];
    if (f.required !== false && !NEVER_REQUIRED.has(f.widget) && isEmptyValue(value)) {
      error(`${file}: "${path}" is required in the CMS but empty in the file (staff could not save it unchanged).`);
    }
  }
  for (const [key, value] of Object.entries(data)) {
    const f = declared.get(key);
    const path = where ? `${where}.${key}` : key;
    if (!f) {
      error(`${file}: key "${path}" is not declared in the CMS fields (the CMS would not show it).`);
      continue;
    }
    checkValue(value, f, path, file);
    if (f.widget === 'object' && f.fields) checkEntry(value, f.fields, path, file);
    if (f.widget === 'list' && Array.isArray(value)) {
      if (f.fields) value.forEach((item, i) => checkEntry(item, f.fields, `${path}[${i}]`, file));
      if (f.field) value.forEach((item, i) => checkValue(item, f.field, `${path}[${i}]`, file));
    }
  }
  const bodyField = where === '' && declared.get('body');
  if (bodyField && body !== undefined) checkValue(body.trim(), bodyField, 'body', file);
}

/** Split a Markdown file into frontmatter data (or null) and body. */
function readMarkdown(text) {
  const m = text.match(/^﻿?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  return m ? { data: parse(m[1]) ?? {}, body: text.slice(m[0].length) } : { data: null, body: text };
}

const counts = {};
for (const c of collections) {
  if (c.folder) {
    const dir = join(root, c.folder);
    if (!existsSync(dir) || !statSync(dir).isDirectory()) {
      (isAllowedMissing(c.folder) ? warn : error)(`collection "${c.name}": folder ${c.folder} does not exist yet.`);
      counts[c.name] = 0;
      continue;
    }
    const ext = `.${c.extension ?? 'md'}`;
    const files = readdirSync(dir).filter((f) => f.endsWith(ext) && statSync(join(dir, f)).isFile());
    counts[c.name] = files.length;
    for (const f of files) {
      const path = `${c.folder}/${f}`;
      let md;
      try {
        md = readMarkdown(readFileSync(join(dir, f), 'utf8'));
      } catch (e) {
        error(`${path}: frontmatter does not parse: ${e.message}`);
        continue;
      }
      if (md.data === null) {
        error(`${path}: no frontmatter block (--- … ---) found.`);
        continue;
      }
      checkEntry(md.data, c.fields ?? [], '', path, md.body);
    }
  }
  for (const file of c.files ?? []) {
    const path = join(root, file.file);
    if (!existsSync(path)) {
      (isAllowedMissing(file.file) ? warn : error)(`collection "${c.name}": file ${file.file} does not exist yet.`);
      counts[c.name] = 0;
      continue;
    }
    counts[c.name] = (counts[c.name] ?? 0) + 1;
    if (file.file.endsWith('.json')) {
      let data;
      try {
        data = JSON.parse(readFileSync(path, 'utf8'));
      } catch (e) {
        error(`${file.file}: JSON does not parse: ${e.message}`);
        continue;
      }
      checkEntry(data, file.fields ?? [], '', file.file);
    }
  }
}

// ---------------------------------------------------------------------------
// 5. Select options that copy a TypeScript list must match it exactly
// ---------------------------------------------------------------------------
const ENUM_SOURCES = [
  { collections: ['treatments', 'treatments_hi'], path: ['concern'], file: 'src/lib/booking.ts', list: 'concernKeys' },
  { collections: ['treatments', 'treatments_hi'], path: ['steps', 'diagram'], file: 'src/collections/core.ts', list: 'diagramKeys' },
  { collections: ['treatments', 'treatments_hi'], path: ['problems'], file: 'src/data/problems.ts', list: 'problemKeys' },
  { collections: ['treatments', 'treatments_hi'], path: ['steps', 'icon'], file: 'src/collections/core.ts', list: 'stepIconKeys' },
  { collections: ['problems', 'problems_hi'], path: ['doNow', 'icon'], file: 'src/collections/library.ts', list: 'contentIcons' },
  { collections: ['problems', 'problems_hi'], path: ['options', 'icon'], file: 'src/collections/library.ts', list: 'contentIcons' },
  { collections: ['aftercare', 'aftercare_hi'], path: ['keyPoints', 'icon'], file: 'src/collections/library.ts', list: 'contentIcons' },
  { collections: ['learn', 'learn_hi'], path: ['inShort', 'icon'], file: 'src/collections/library.ts', list: 'contentIcons' },
  { collections: ['problems', 'problems_hi'], path: ['doNowFrom'], file: 'src/collections/library.ts', list: 'firstAidIds' },
  { collections: ['problems', 'problems_hi'], path: ['firstAid'], file: 'src/collections/library.ts', list: 'firstAidIds' },
  // Inline enum (no exported list): matched by its schema key.
  { collections: ['learn', 'learn_hi'], path: ['audience'], file: 'src/collections/library.ts', list: 'audience',
    match: /\baudience:\s*z\.enum\(\[([\s\S]*?)\]\)/ },
];

function fieldAt(fields, path) {
  let f;
  for (const name of path) {
    f = (fields ?? []).find((x) => x.name === name);
    if (!f) return undefined;
    fields = f.fields;
  }
  return f;
}

const enumsChecked = [];
for (const src of ENUM_SOURCES) {
  const full = join(root, src.file);
  const text = existsSync(full) ? readFileSync(full, 'utf8') : '';
  const m = text.match(src.match ?? new RegExp(`export const ${src.list}\\s*=\\s*\\[([\\s\\S]*?)\\]\\s*as const`));
  if (!m) {
    warn(`option sync skipped: ${src.list} not found in ${src.file}.`);
    continue;
  }
  const expected = [...m[1].matchAll(/'([^']*)'|"([^"]*)"/g)].map((x) => x[1] ?? x[2]);
  for (const name of src.collections) {
    const c = byName.get(name);
    const f = c && fieldAt(c.fields, src.path);
    if (!f) {
      error(`collection "${name}": field ${src.path.join('.')} (copy of ${src.list}) is missing.`);
      continue;
    }
    const got = optionValues(f);
    const missing = expected.filter((v) => !got.includes(v));
    const extra = got.filter((v) => !expected.includes(v));
    if (missing.length || extra.length) {
      error(`collection "${name}": ${src.path.join('.')} options differ from ${src.list} (${src.file})` +
        `${missing.length ? `; missing: ${missing.join(', ')}` : ''}${extra.length ? `; extra: ${extra.join(', ')}` : ''}.`);
    }
  }
  enumsChecked.push(src.list);
}

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------
console.log(`Decap CMS config: ${rel(configPath)} (root: ${root})`);
console.log(`  Decap version pinned: ${decapVersion ?? '(none)'}`);
console.log(`  Backend: ${config?.backend?.name ?? '?'} · publish_mode: ${config?.publish_mode ?? 'simple'}`);
console.log(`  Collections (${collections.length}): ${collections.map((c) => `${c.name} [${counts[c.name] ?? 0}]`).join(', ')}`);
console.log(`  Options in sync with: ${enumsChecked.length ? [...new Set(enumsChecked)].join(', ') : '(none found)'}`);
for (const w of warnings) console.log(`  ! ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`  ✗ ${e}`);
  console.error(`\n✗ ${errors.length} error(s).`);
  process.exit(1);
}
console.log(`\n✓ CMS config OK (${warnings.length} warning(s)).`);
