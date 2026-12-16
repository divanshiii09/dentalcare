/**
 * Behaviour of each V3 feature with its flag on. Each block skips itself when the flag is off,
 * so this file passes on the default build and does real work under `npm run test:features`.
 */
import { expect, test, type Page, type Request } from '@playwright/test';
import { blockThirdParty, features, site, watchErrors } from './helpers';
import { parseEvent } from '../src/lib/analytics/events';
import { featureSettings } from '../src/config/features';

/** Captures POSTs to one /api/ endpoint without sending them anywhere. */
async function captureApi(page: Page, endpoint: 'book') {
  const posts: Request[] = [];
  await page.route(`**/api/${endpoint}`, (route) => {
    posts.push(route.request());
    return route.fulfill({ status: 204 });
  });
  return posts;
}

test.describe('slot picker', () => {
  test.skip(!features.slotPicker, 'flag slotPicker is off');

  test('date tabs, time chips and the submitted fields', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/v3-preview/slot-picker/');
    const picker = page.locator('[data-slot-picker]').first();
    const tabs = picker.getByRole('tab');
    await expect(tabs).toHaveCount(7);
    await expect(picker.getByText('Sample times for testing')).toBeVisible();

    // Keyboard: arrow keys move between days (WAI-ARIA tabs).
    const selected = picker.locator('[role=tab][aria-selected=true]');
    const before = await selected.getAttribute('id');
    await selected.focus();
    await page.keyboard.press('ArrowRight');
    await expect(picker.locator('[role=tab][aria-selected=true]')).not.toHaveAttribute('id', before!);
    await page.keyboard.press('Home');
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');

    // Pick the first time on the first day that has times.
    const dayWithTimes = tabs.filter({ hasNotText: /Closed|Full/ }).first();
    await dayWithTimes.click();
    const panel = page.locator(`#${await dayWithTimes.getAttribute('aria-controls')}`);
    await expect(panel.locator('legend').first()).toHaveText(/Morning|Afternoon|Evening/);
    const chip = panel.locator('label').first();
    await chip.click();
    await expect(picker.locator('[data-summary]')).toHaveText(/^Selected: .+ IST$/);

    // What the booking form would send: the slot id and a readable label — and no fallback chips.
    await page.getByRole('button', { name: 'Show what the form would send' }).click();
    const out = await page.locator('[data-demo-output]').innerText();
    expect(out).toMatch(/^slot = \d{4}-\d{2}-\d{2}T\d{2}:\d{2}\+05:30$/m);
    expect(out).toMatch(/^slot_label = .+ IST$/m);
    expect(out).not.toMatch(/^(day|time) = /m);

    await picker.getByRole('button', { name: 'Clear time' }).click();
    await expect(picker.locator('[data-summary]')).toHaveText('No time selected yet.');
    expect(errors).toEqual([]);
  });

  test('Hindi labels', async ({ page }) => {
    await page.goto('/v3-preview/slot-picker/');
    const hi = page.locator('[lang=hi] [data-slot-picker]');
    await expect(hi.getByRole('heading', { name: 'समय चुनें' })).toBeVisible();
    await expect(hi.getByRole('tab').first()).toContainText(/आज|कल/);
  });

  test('without JavaScript the preferred day / time chips show instead', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/v3-preview/slot-picker/');
    await expect(page.locator('[data-slot-picker]').first()).toBeHidden();
    await expect(page.locator('[data-slot-fallback]').getByText('Preferred day')).toBeVisible();
    await context.close();
  });
});

test.describe('cost estimator', () => {
  test.skip(!features.costEstimator, 'flag costEstimator is off');

  test('adds up ranges with quantities and keeps the standing line', async ({ page }) => {
    await page.goto('/v3-preview/cost-estimator/');
    const est = page.locator('[data-estimator]');
    await expect(est.locator('[data-total]')).toHaveText('Tick a treatment above to see a typical range.');
    await expect(est).toContainText('Final cost after examination; you get a written estimate before treatment starts.');

    const rct = est.locator('li', { has: page.locator('input[value="root-canal-treatment"]') });
    const box = rct.locator('input[type=checkbox]');
    const [from, to] = [Number(await box.getAttribute('data-from')), Number(await box.getAttribute('data-to'))];
    await rct.locator('label').first().click();
    await rct.getByRole('button', { name: 'One more' }).click();
    const inr = (n: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
    await expect(est.locator('[data-total]')).toHaveText(`${inr(from * 2)} – ${inr(to * 2)}`);

    // Quantity can't go below 1 or above the limit.
    for (let i = 0; i < 5; i++) await rct.getByRole('button', { name: 'One fewer' }).click();
    await expect(rct.locator('[data-qty-input]')).toHaveValue('1');

    // The WhatsApp link never carries the treatments the patient ticked.
    const wa = await est.getByRole('link', { name: /WhatsApp/ }).getAttribute('href');
    expect(decodeURIComponent(wa!)).not.toMatch(/root canal|RCT/i);

    await est.getByRole('button', { name: 'Clear all' }).click();
    await expect(est.locator('[data-total]')).toHaveText('Tick a treatment above to see a typical range.');
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  });

  test('Hindi version: Hindi labels, the same fee numbers as English', async ({ page }) => {
    // Local-language treatment entries carry no fee (V2 schema): numbers must come from the English entries.
    const read = async (path: string) => {
      await page.goto(path);
      return page.locator('[data-estimator] input[name="treatment"]').evaluateAll((els) =>
        els.map((e) => ({ id: (e as HTMLInputElement).value, from: e.getAttribute('data-from'), to: e.getAttribute('data-to'), title: e.getAttribute('data-title') })),
      );
    };
    const en = await read('/v3-preview/cost-estimator/');
    const hi = await read('/v3-preview/cost-estimator-hi/');
    await expect(page.locator('[data-estimator]')).toContainText('आख़िरी ख़र्च जाँच के बाद तय होता है');
    expect(hi.map(({ id, from, to }) => ({ id, from, to }))).toEqual(en.map(({ id, from, to }) => ({ id, from, to })));
    expect(hi.length).toBeGreaterThan(0);
    for (const item of hi) expect(item.title, item.id).toMatch(/[\u0900-\u097F]/);
  });
});

test.describe('analytics', () => {
  test.skip(!features.analytics, 'flag analytics is off');
  const scriptSrc = featureSettings.analytics.scriptSrc;

  /** Vercel's queue (window.vaq): the local server's stand-in script doesn't drain it, so the test can read it. */
  const queued = (page: Page) =>
    page.evaluate(() => ((window as any).vaq ?? []).map((args: ArrayLike<unknown>) => Array.from(args).map((a) => (typeof a === 'function' ? 'fn' : a))));

  test('page views + tap events via Vercel Web Analytics, allow-listed fields only, no cookies', async ({ page, context }) => {
    await blockThirdParty(page);
    const errors = watchErrors(page);
    const script = page.waitForRequest((r) => new URL(r.url()).pathname === scriptSrc);
    await page.goto('/v3-preview/analytics/');
    expect(new URL((await script).url()).origin).toBe(new URL(page.url()).origin); // same origin, not third party

    const events: unknown[] = [];
    await page.exposeFunction('__record', (e: unknown) => events.push(e));
    await page.evaluate(() => window.addEventListener('clinic:analytics', (e) => (window as any).__record((e as CustomEvent).detail)));

    await page.getByRole('link', { name: /^Call / }).click();
    await page.getByRole('link', { name: /^Emergency / }).click();
    await page.getByRole('link', { name: /WhatsApp \(message/ }).click();
    await page.getByRole('link', { name: 'Get directions' }).click();
    await page.getByLabel(/Your name/).fill('Asha Verma');
    await page.getByRole('button', { name: 'Submit demo form' }).click();

    await expect.poll(() => events.length).toBe(5);
    expect(events.map((e: any) => e.name)).toEqual(['call_tap', 'emergency_call_tap', 'whatsapp_tap', 'directions_tap', 'form_submit']);
    for (const e of events) expect(parseEvent(e), JSON.stringify(e)).not.toBeNull();

    // What was handed to Vercel: beforeSend first, then exactly these events, nothing personal.
    const q = await queued(page);
    expect(q[0]).toEqual(['beforeSend', 'fn']);
    const sent = q.filter((args: unknown[]) => args[0] === 'event').map((args: unknown[]) => args[1]);
    expect(sent).toEqual(events);
    for (const e of sent) expect(Object.keys((e as any).data).length).toBeLessThanOrEqual(2); // Pro plan limit
    expect(JSON.stringify(q)).not.toMatch(/Asha|Verma|root canal|\d{6,}/i);

    // beforeSend: query strings and hashes never reach Vercel; the registration form is dropped.
    const cleaned = await page.evaluate(() => {
      const fn = (window as any).vaq[0][1] as (e: { type: string; url: string }) => { url: string } | null;
      const o = location.origin;
      return [
        fn({ type: 'pageview', url: `${o}/book/?name=Asha&phone=9876543210#x` })?.url,
        fn({ type: 'event', url: `${o}/hi/fees/?emi=1` })?.url,
        fn({ type: 'pageview', url: `${o}/register/` }),
        fn({ type: 'pageview', url: `${o}/hi/register/?step=2` }),
      ];
    });
    const o = new URL(page.url()).origin;
    expect(cleaned).toEqual([`${o}/book/`, `${o}/hi/fees/`, null, null]);

    expect(await context.cookies()).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('loads nothing when the browser sends Global Privacy Control', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true }));
    const requests: string[] = [];
    page.on('request', (r) => requests.push(new URL(r.url()).pathname));
    await page.goto('/v3-preview/analytics/');
    await page.getByRole('link', { name: /^Call / }).click();
    expect(await page.evaluate(() => typeof (window as any).va)).toBe('undefined');
    expect(requests).not.toContain(scriptSrc);
  });

  test('is never loaded on the registration form', async ({ page }) => {
    test.skip(!features.preVisitForm, 'flag preVisitForm is off');
    const requests: string[] = [];
    page.on('request', (r) => requests.push(new URL(r.url()).pathname));
    await page.goto('/register/');
    await expect(page.locator('[data-analytics-config]')).toHaveCount(0);
    expect(await page.evaluate(() => typeof (window as any).va)).toBe('undefined');
    expect(requests).not.toContain(scriptSrc);
  });
});

test.describe('video consultation', () => {
  test.skip(!features.videoConsult, 'flag videoConsult is off');

  test('emergencies go to the phone; the request form validates and posts only its own fields', async ({ page }) => {
    const posts = await captureApi(page, 'book');
    await page.goto('/video-consult/');
    await expect(page.getByRole('link', { name: `Call ${site.emergencyPhone.display}` })).toHaveAttribute('href', `tel:${site.emergencyPhone.tel}`);

    const form = page.locator('form[data-track-form="video"]');
    const consent = form.locator('input[name=consent]');
    await expect(consent).not.toBeChecked();
    await expect(form.locator('input[name=reminders]')).not.toBeChecked();
    await expect(form.locator('input[type=email]')).toHaveCount(0);

    await form.getByRole('button', { name: 'Request video consultation' }).click();
    await expect(form.getByText('Enter your name.')).toBeVisible();
    await expect(form.locator('#vc-name')).toBeFocused();
    expect(posts).toHaveLength(0);

    await form.getByLabel(/Your name/).fill('Test Patient');
    await form.getByLabel(/Mobile or WhatsApp number/).fill('98765-43210');
    await consent.check();
    await form.getByRole('button', { name: 'Request video consultation' }).click();
    await expect.poll(() => posts.length).toBe(1);
    const body = new URLSearchParams(posts[0].postData() ?? '');
    expect(body.get('type')).toBe('video');
    expect(body.get('consent')).toBe('yes');
    expect(body.get('reminders')).toBeNull();
    // Only fields V1's /api/book understands, plus the V3 extras parsed by src/lib/scheduling/request.ts.
    const allowed = new Set(['type', 'company', 'lang', 'elapsed', 'name', 'phone', 'timezone', 'topic', 'time', 'slot', 'slot_label', 'consent', 'reminders']);
    expect(Number(body.get('elapsed'))).toBeGreaterThan(0);
    for (const key of body.keys()) expect(allowed.has(key), key).toBe(true);
  });
});

test.describe('international page', () => {
  test.skip(!features.internationalPage, 'flag internationalPage is off');

  test('hours table follows the chosen time zone', async ({ page }) => {
    await page.goto('/international/');
    await page.locator('#tz-view').selectOption('America/New_York');
    const monday = page.locator('[data-hours-row][data-day="1"] [data-local]');
    // Clinic mornings in India are the previous evening on the US east coast.
    await expect(monday).toContainText('Sun');
    await page.locator('#tz-view').selectOption('Asia/Kolkata');
    await expect(monday).not.toContainText('Sun');
    await expect(page.locator('[data-hours-row][data-day="0"] [data-local]')).toHaveText('Closed');
  });

  test('accepts an international number and requires the consent box', async ({ page }) => {
    const posts = await captureApi(page, 'book');
    await page.goto('/international/');
    const form = page.locator('form[data-track-form="international"]');
    await form.getByLabel(/Your name/).fill('Test Patient');
    await form.getByLabel(/WhatsApp number with country code/).fill('+971 50 123 4567');
    await form.locator('#in-tz').selectOption('Asia/Dubai');
    await form.getByRole('button', { name: 'Request appointment' }).click();
    await expect(form.getByText('Tick the box to agree')).toBeVisible();
    expect(posts).toHaveLength(0);
    await form.locator('input[name=consent]').check();
    await form.getByRole('button', { name: 'Request appointment' }).click();
    await expect.poll(() => posts.length).toBe(1);
    const body = new URLSearchParams(posts[0].postData() ?? '');
    expect(body.get('type')).toBe('international');
    expect(body.get('timezone')).toBe('Asia/Dubai');
  });
});

test.describe('pre-visit registration', () => {
  test.skip(!features.preVisitForm, 'flag preVisitForm is off');

  test('is private, asks a guardian for children, and sends nothing in preview', async ({ page }) => {
    const posts = await captureApi(page, 'book');
    const requests: string[] = [];
    page.on('request', (r) => r.method() !== 'GET' && requests.push(r.url()));
    await page.goto('/register/');
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
    await expect(page.locator('meta[name=referrer]')).toHaveAttribute('content', 'no-referrer');
    await expect(page.locator('textarea')).toHaveCount(0);
    const form = page.locator('form[data-register-form]');
    await expect(form).toHaveAttribute('method', 'dialog');

    await form.getByLabel(/Patient’s full name/).fill('Test Child');
    await form.getByLabel('Day').fill('5');
    await form.getByLabel('Month').fill('6');
    await form.getByLabel('Year').fill(String(new Date().getFullYear() - 8));
    await expect(form.locator('[data-guardian]')).toBeVisible();
    await form.getByLabel(/Mobile number/).fill('9876543210');
    await form.locator('input[name=consent]').check();
    await form.getByRole('button', { name: 'Review my answers' }).click();
    await expect(form.getByText('Enter the parent’s or guardian’s name.')).toBeVisible();

    await form.getByLabel(/Parent’s or guardian’s full name/).fill('Test Parent');
    await form.getByLabel(/Relationship to the patient/).selectOption('mother');
    await form.locator('input[name=guardian_consent]').check();
    await form.locator('fieldset[data-question=allergy]').getByText('Yes', { exact: true }).click();
    await expect(form.locator('[data-allergy-detail]')).toBeVisible();
    await form.getByRole('button', { name: 'Review my answers' }).click();

    await expect(page.getByRole('heading', { name: 'Check your answers' })).toBeFocused();
    await expect(form.locator('[data-summary]')).toContainText('Test Parent (Mother)');
    await expect(form.getByRole('button', { name: 'Send securely' })).toBeDisabled();
    expect(posts).toHaveLength(0);
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);

    await form.getByRole('button', { name: 'Change my answers' }).click();
    await form.getByRole('button', { name: 'Clear the form' }).click();
    await expect(form.getByLabel(/Patient’s full name/)).toHaveValue('');
  });
});

test.describe('content manager', () => {
  test.skip(!features.cms, 'flag cms is off');

  test('admin page is private and pins Decap; config is served', async ({ request }) => {
    const html = await (await request.get('/admin/')).text();
    expect(html).toContain('noindex, nofollow');
    expect(html).toMatch(/decap-cms@\d+\.\d+\.\d+\/dist\/decap-cms\.js/);
    expect(html).toContain('integrity="sha384-');
    const yml = await request.get('/admin/config.yml');
    expect(yml.status()).toBe(200);
    expect(await yml.text()).toContain('publish_mode: editorial_workflow');
  });
});
