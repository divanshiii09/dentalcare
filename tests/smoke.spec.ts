/**
 * Smoke tests: every built page, at 360px and 1280px. They run against whatever pages exist, so
 * they keep working as V1 and V2 add pages.
 */
import { expect, test } from '@playwright/test';
import { FLAG_ROUTES, blockThirdParty, builtRoutes, features, site, watchErrors } from './helpers';
import { findBanned } from '../scripts/banned-words.mjs';

const routes = builtRoutes();

test.describe('every page', () => {
  for (const route of routes) {
    test(`${route} loads cleanly`, async ({ page, context }, info) => {
      const errors = watchErrors(page);
      const thirdParty = await blockThirdParty(page);
      const res = await page.goto(route);
      expect(res?.status(), 'HTTP status').toBe(200);

      // Basics every page needs.
      await expect(page).toHaveTitle(/\S/);
      expect(await page.locator('html').getAttribute('lang')).toMatch(/^(en|hi)-IN$/);
      expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
      // Exactly one h1 on public pages; internal noindex pages (e.g. the style guide's type specimens) may show more.
      const noindex = await page.evaluate(() => (document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '').includes('noindex'));
      if (noindex) expect(await page.locator('h1').count(), 'at least one h1').toBeGreaterThanOrEqual(1);
      else await expect(page.locator('h1'), 'exactly one h1').toHaveCount(1);
      await expect(page.locator('a.skip-link[href="#main"]')).toHaveCount(1);
      await expect(page.locator('main#main')).toHaveCount(1);

      // Compliance: no review markup, no cookies, nothing written to the browser.
      const html = await page.content();
      expect(html, 'no aggregateRating schema').not.toContain('aggregateRating');
      const visible = await page.locator('body').innerText();
      expect(findBanned(visible), 'banned word in visible text').toBeNull();
      expect(await context.cookies(), 'no cookies').toEqual([]);
      expect(await page.evaluate(() => localStorage.length + sessionStorage.length), 'no web storage').toBe(0);

      // Budget: at most 2 third-party requests (CLAUDE.md → Performance budgets).
      expect(thirdParty.length, `third-party requests: ${thirdParty.join(', ')}`).toBeLessThanOrEqual(2);

      // Layout: no sideways scrolling at this width.
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, 'horizontal overflow (px)').toBeLessThanOrEqual(0);

      // Call / WhatsApp in the same place on every page (WCAG 3.2.6). The staff-only desk (/desk/, V4)
      // has no patient shell, so it is skipped here.
      if (route.startsWith('/desk/')) {
        await expect(page.locator('[data-action-bar]')).toHaveCount(0);
      } else if (info.project.name === 'mobile-360') {
        const bar = page.locator('[data-action-bar]');
        await expect(bar).toBeVisible();
        const hrefs = await bar.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href') ?? ''));
        expect(hrefs[0]).toBe(`tel:${site.phone.tel}`);
        expect(hrefs[1]).toMatch(/^https:\/\/wa\.me\//);
      } else {
        await expect(page.locator('header').getByRole('link', { name: site.phone.display })).toBeVisible();
      }

      expect(errors, 'console errors').toEqual([]);
    });
  }

  test('every touch target in the sticky bar is at least 48px tall', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile-360', 'mobile only');
    await page.goto('/');
    const heights = await page.locator('[data-action-bar] a').evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height));
    for (const h of heights) expect(h).toBeGreaterThanOrEqual(48);
  });
});

test.describe('feature flags', () => {
  for (const [flag, paths] of Object.entries(FLAG_ROUTES)) {
    const on = features[flag as keyof typeof features];
    test(`${flag} is ${on ? 'on' : 'off'}: its routes ${on ? 'exist' : 'do not exist'}`, async ({ request }) => {
      for (const path of paths) {
        const res = await request.get(path, { maxRedirects: 0 });
        expect(res.status(), path).toBe(on ? 200 : 404);
      }
    });
  }

  test('pages carry no markup from features that are off', async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      const present = await page.locator('[data-feature]').evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.feature));
      for (const flag of present) expect(features[flag as keyof typeof features], `${route} renders ${flag}`).toBe(true);
    }
  });
});
