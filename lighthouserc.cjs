/**
 * Lighthouse CI budgets (CLAUDE.md → Performance budgets; report §9). Mobile emulation with
 * Lighthouse's default slow-4G throttling.
 *
 *   npm run lighthouse                    → audits every page built in dist/
 *   DIST_DIR=tests/.dist-features npm run lighthouse   → a flags-on build
 *   LH_RUNS=5 npm run lighthouse          → more runs (default 3; assertions use the median run)
 *   LH_PATHS=/,/fees/ npm run lighthouse  → only these pages
 *
 * Lab proxies: INP can't be measured without real users, so Total Blocking Time (≤ 100 ms) stands
 * in for it. "Under 30 KB of JavaScript" and "home under 500 KB" are checked on transfer size.
 * Uses the installed Google Chrome (CHROME_PATH overrides).
 */
const { existsSync, readdirSync, statSync } = require('node:fs');
const { join, relative, resolve } = require('node:path');

const root = __dirname;
const dist = resolve(root, process.env.DIST_DIR || 'dist');
const port = Number(process.env.LH_PORT || 4344);

function pages(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) pages(p, out);
    else if (name === 'index.html') out.push('/' + relative(dist, dir).split('\\').join('/'));
  }
  return out;
}

if (!existsSync(join(dist, 'index.html'))) throw new Error(`lighthouserc: no build in ${dist}`);
const paths = pages(dist)
  .map((p) => (p === '/' ? '/' : `${p}/`))
  .filter((p) => !p.startsWith('/admin/')) // Decap's own app, not a patient page
  .filter((p) => !process.env.LH_PATHS || process.env.LH_PATHS.split(',').includes(p))
  .sort();

/**
 * Three groups (patterns are mutually exclusive):
 *  - INTERNAL: reference/preview pages patients never see → accessibility + best practices only.
 *  - NOINDEX: patient pages kept out of search on purpose (/register/) → all budgets, no SEO score.
 *  - everything else: all budgets + SEO.
 */
const INTERNAL = '/(styleguide|v3-preview)/';
const NOINDEX = '/register/';

/** Lab results vary run to run (font swaps, timers), so each assertion uses the median of the runs. */
const median = { aggregationMethod: 'median-run' };
const budgets = {
  'categories:performance': ['error', { minScore: 0.95, ...median }],
  'categories:accessibility': ['error', { minScore: 0.95, ...median }],
  'categories:best-practices': ['error', { minScore: 0.95, ...median }],
  'largest-contentful-paint': ['error', { maxNumericValue: 2000, ...median }],
  'cumulative-layout-shift': ['error', { maxNumericValue: 0.05, ...median }],
  'total-blocking-time': ['error', { maxNumericValue: 100, ...median }],
  'resource-summary:script:size': ['error', { maxNumericValue: 30 * 1024, ...median }],
  'resource-summary:total:size': ['error', { maxNumericValue: 500 * 1024, ...median }],
  'resource-summary:third-party:count': ['error', { maxNumericValue: 2, ...median }],
};

/**
 * Known issues in files V3 doesn't own (progress.md → Integration requests). Until they are applied
 * these assertions only WARN; `LH_STRICT=1 npm run lighthouse` enforces them. Remove entries once fixed.
 */
const strict = !!process.env.LH_STRICT;
const KNOWN = [
  // V3-15: the utility bar grows when the live open/closed status replaces "Clinic hours" (every page).
  { pages: '.*', audits: ['cumulative-layout-shift', 'categories:performance'], request: 'V3-15' },
  // V3-16: DentistCard <dl> structure lowers the accessibility score where the card appears.
  { pages: '^https?://[^/]+/(hi/|dentists/)?$', audits: ['categories:accessibility'], request: 'V3-16' },
];
/** Downgrade the site-wide known audits ('.*' entries) to "warn". */
function known(assertions) {
  if (strict) return assertions;
  const out = { ...assertions };
  for (const k of KNOWN.filter((k) => k.pages === '.*')) {
    for (const id of k.audits) if (out[id]) out[id] = ['warn', out[id][1]];
  }
  return out;
}

/** Split a group so pages with page-scoped known issues get their own (mutually exclusive) entry. */
function splitKnownPages(group) {
  const scoped = strict ? [] : KNOWN.filter((k) => k.pages !== '.*');
  if (!scoped.length || !group.assertions['categories:seo']) return [group];
  const any = scoped.map((k) => `(?:${k.pages})`).join('|');
  const rest = { ...group, matchingUrlPattern: `^(?!${any})${group.matchingUrlPattern.replace(/^\^/, '')}` };
  const pages = scoped.map((k) => ({
    matchingUrlPattern: k.pages,
    assertions: Object.fromEntries(
      Object.entries(group.assertions).map(([id, v]) => [id, k.audits.includes(id) ? ['warn', v[1]] : v]),
    ),
  }));
  return [rest, ...pages];
}

module.exports = {
  ci: {
    collect: {
      startServerCommand: `node ${JSON.stringify(join(root, 'scripts/serve.mjs'))} ${JSON.stringify(dist)} ${port}`,
      startServerReadyPattern: 'serve:',
      url: paths.map((p) => `http://localhost:${port}${p}`),
      numberOfRuns: Number(process.env.LH_RUNS || 3),
      chromePath: process.env.CHROME_PATH || (existsSync('/Applications/Google Chrome.app') ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : undefined),
      settings: { chromeFlags: '--headless=new --no-sandbox' },
    },
    assert: {
      assertMatrix: [
        { matchingUrlPattern: `^(?!.*(${INTERNAL}|${NOINDEX})).*$`, assertions: known({ ...budgets, 'categories:seo': ['error', { minScore: 0.95, ...median }] }) },
        { matchingUrlPattern: `.*${NOINDEX}.*`, assertions: known(budgets) },
        {
          matchingUrlPattern: `.*${INTERNAL}.*`,
          assertions: {
            'categories:accessibility': budgets['categories:accessibility'],
            'categories:best-practices': budgets['categories:best-practices'],
          },
        },
      ].flatMap(splitKnownPages),
    },
    upload: { target: 'filesystem', outputDir: join(root, 'tests/.lighthouse') },
  },
};
