/**
 * Accessibility: axe-core with the WCAG 2.0/2.1/2.2 A and AA rules, on every built page and on the
 * interactive states of V3 features (selected chips, inline errors, review steps). Tagged @a11y so
 * `npm run test:a11y` runs only these and `npm run test:smoke` skips them.
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { builtRoutes, features } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

/**
 * Known issues in files V3 doesn't own, each tied to an integration request in progress.md.
 * Matching violations are reported as warnings (test annotations + console) instead of failing,
 * so the suite still catches anything NEW. V3's own pages are never covered by this list.
 * Remove an entry once its request is applied; `A11Y_STRICT=1 npm run test:a11y` ignores the list.
 */
const V3_PAGES = /^\/(video-consult|international|register|v3-preview)\//;
const KNOWN: { rule: string; pages: RegExp; request: string; selector?: string }[] = [
  { rule: 'color-contrast', pages: /^\/styleguide\/$/, selector: '.bg-line-strong', request: 'V3-11 (style guide swatch label)' },
  { rule: 'link-in-text-block', pages: /^\//, request: 'V3-10 (underline links in global.css)' },
  { rule: 'definition-list', pages: /^\/(hi\/)?(dentists\/)?$/, request: 'V3-16 (DentistCard <dl>)' },
  { rule: 'dlitem', pages: /^\/(hi\/)?(dentists\/)?$/, request: 'V3-16 (DentistCard <dl>)' },
  { rule: 'scrollable-region-focusable', pages: /^\/(hi\/)?treatments\/[^/]+\/$/, request: 'V3-17 (treatment tables, EN + HI template)' },
];
const strict = !!process.env.A11Y_STRICT;

async function audit(page: Page) {
  const path = new URL(page.url()).pathname;
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const isKnown = (id: string, targets: string[]) =>
    !strict &&
    !V3_PAGES.test(path) &&
    KNOWN.find((k) => k.rule === id && k.pages.test(path) && (!k.selector || targets.every((t) => t.includes(k.selector!))));
  const fresh: string[] = [];
  for (const v of violations) {
    const targets = v.nodes.map((n) => n.target.join(' '));
    const known = isKnown(v.id, targets);
    if (known) {
      test.info().annotations.push({ type: 'known-issue', description: `${known.request}: ${v.id} on ${path} (${targets.length} element(s))` });
    } else {
      fresh.push(`${v.id} (${v.impact}): ${v.help}\n    ${targets.slice(0, 5).join('\n    ')}`);
    }
  }
  expect(fresh, fresh.join('\n')).toEqual([]);
}

test.describe('axe @a11y', () => {
  for (const route of builtRoutes()) {
    test(`${route} @a11y`, async ({ page }) => {
      await page.route(/^https?:\/\/(?!localhost[:/])/, (r) => r.abort());
      await page.goto(route);
      await page.waitForLoadState('networkidle');
      await audit(page);
    });
  }

  test('slot picker with a time selected @a11y', async ({ page }) => {
    test.skip(!features.slotPicker, 'flag off');
    await page.goto('/v3-preview/slot-picker/');
    const picker = page.locator('[data-slot-picker]').first();
    await picker.getByRole('tab').filter({ hasNotText: /Closed|Full/ }).first().click();
    await picker.locator('[role=tabpanel]:not([hidden]) label').first().click();
    await audit(page);
  });

  test('estimator with treatments ticked @a11y', async ({ page }) => {
    test.skip(!features.costEstimator, 'flag off');
    await page.goto('/v3-preview/cost-estimator/');
    await page.locator('[data-estimator] li > label').nth(2).click();
    await page.locator('[data-estimator] li > label').nth(7).click();
    await audit(page);
  });

  for (const [flag, path, button] of [
    ['videoConsult', '/video-consult/', 'Request video consultation'],
    ['internationalPage', '/international/', 'Request appointment'],
  ] as const) {
    test(`${path} form showing errors @a11y`, async ({ page }) => {
      test.skip(!features[flag], 'flag off');
      await page.goto(path);
      await page.locator('form[data-v3-form]').getByRole('button', { name: button }).click();
      await audit(page);
    });
  }

  test('registration: guardian section, errors and review step @a11y', async ({ page }) => {
    test.skip(!features.preVisitForm, 'flag off');
    await page.goto('/register/');
    const form = page.locator('form[data-register-form]');
    await form.getByLabel('Year').fill(String(new Date().getFullYear() - 8));
    await form.getByLabel('Day').fill('1');
    await form.getByLabel('Month').fill('1');
    await form.getByRole('button', { name: 'Review my answers' }).click();
    await audit(page);
    await form.getByLabel(/Patient’s full name/).fill('Test Child');
    await form.getByLabel(/Mobile number/).fill('9876543210');
    await form.getByLabel(/Parent’s or guardian’s full name/).fill('Test Parent');
    await form.getByLabel(/Relationship to the patient/).selectOption('father');
    await form.locator('input[name=guardian_consent]').check();
    await form.locator('input[name=consent]').check();
    await form.getByRole('button', { name: 'Review my answers' }).click();
    await expect(page.getByRole('heading', { name: 'Check your answers' })).toBeVisible();
    await audit(page);
  });
});
