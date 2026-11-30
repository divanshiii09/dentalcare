/** Shared helpers for the Playwright suites. */
import { readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import type { Page } from '@playwright/test';

export { features } from '../src/config/features';
export { site } from '../src/config/site';

export const DIST = resolve(process.env.DIST_DIR ?? 'dist');

/** Every built page, as a URL path ("/", "/hi/", "/video-consult/"…). The CMS shell is skipped. */
export function builtRoutes(): string[] {
  if (!existsSync(DIST)) throw new Error(`No build in ${DIST}. Run the build first.`);
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name === 'index.html') out.push('/' + relative(DIST, dir).split('\\').join('/') + (dir === DIST ? '' : '/'));
    }
  };
  walk(DIST);
  return out.map((r) => r.replace(/^\/\/$/, '/')).filter((r) => !r.startsWith('/admin/')).sort();
}

/** Routes each flag adds. With the flag off, none of them may exist. */
export const FLAG_ROUTES = {
  slotPicker: ['/v3-preview/slot-picker/'],
  costEstimator: ['/v3-preview/cost-estimator/', '/v3-preview/cost-estimator-hi/'],
  analytics: ['/v3-preview/analytics/'],
  videoConsult: ['/video-consult/'],
  internationalPage: ['/international/'],
  preVisitForm: ['/register/'],
  cms: ['/admin/', '/admin/config.yml'],
} as const;

/** Collects console errors and uncaught exceptions for a page. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  return errors;
}

/** Fails any request that leaves the local test server (third-party scripts, fonts, beacons). */
export async function blockThirdParty(page: Page): Promise<string[]> {
  const blocked: string[] = [];
  await page.route(/^https?:\/\/(?!localhost[:/])/, (route) => {
    blocked.push(route.request().url());
    return route.abort();
  });
  return blocked;
}
