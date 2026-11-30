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
 * Known issues in files V3 doesn't own, each with an integration request in progress.md.
 * Only the named element is skipped; everything else on the page is still checked.
 */
const KNOWN: Record<string, string[]> = {
  // progress.md → Integration requests: style guide swatch label contrast (white on line-strong is 3.74:1).
  '/styleguide/': ['.bg-line-strong'],
};

async function audit(page: Page) {
  let axe = new AxeBuilder({ page }).withTags(TAGS);
  for (const selector of KNOWN[new URL(page.url()).pathname] ?? []) axe = axe.exclude(selector);
  const { violations } = await axe.analyze();
  const summary = violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.map((n) => n.target.join(' ')).slice(0, 5).join('\n    ')}`);
  expect(summary, summary.join('\n')).toEqual([]);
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
