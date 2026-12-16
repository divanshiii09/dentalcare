# V3 integration requests: exact changes for files V3 doesn't own

Summary rows are in progress.md → Integration requests (V3-1 … V3-18).

**Hosting moved to Vercel on 16 Dec 2026.** V3-1 … 9 were applied by V1 in their Cloudflare form (`functions/api/…`); V1 is porting the booking and slots endpoints to Vercel Functions. V3-5 below now shows the Vercel form. `/api/event` is gone: analytics uses Vercel Web Analytics custom events, with no server code (docs/v3/analytics.md). V3-18 is new.

The original note: Snippets are written against V1's branch `claude/v1-launch-01ef9c` as of 30 Nov 2026 (commit 66ba13b). Everything V3 adds is behind a flag, so applying these changes with the flags off changes nothing on the live site: each component below renders nothing (not even a script) while its flag is off.

## V3-1 · Slot picker in the booking form — `src/components/booking/BookingForm.astro` (V1)

Imports:

```astro
import SlotPicker from '../features/SlotPicker.astro';
import { features } from '../../config/features';
```

Wrap the two existing fieldsets "Preferred day" and "Preferred time" and put the picker before them:

```astro
<SlotPicker lang={lang} headingTag="p" />
<div data-slot-fallback class:list={['space-y-6', features.slotPicker && 'hidden']}>
  <fieldset> …Preferred day (unchanged)… </fieldset>
  <fieldset> …Preferred time (unchanged)… </fieldset>
</div>
```

Use the Tailwind `hidden` class, not the `hidden` attribute: Tailwind's reset hides `[hidden]` with `!important` inside a cascade layer, which the picker's no-JavaScript rule can't override. The picker reveals the wrapper when live times can't load and disables its inputs while the picker is in use, so `day`/`time` aren't sent alongside `slot`.

The picker adds two fields to the form: `slot` and `slot_label`. In the script's success branch, let the received-page summary use the chosen slot:

```ts
day: (data.get('slot_label') as string | null) || chipText(dayInput?.nextElementSibling),
time: data.get('slot_label') ? '' : chipText(timeInput?.nextElementSibling),
```

If the form has the dentist `<select name="dentist">`, the picker reloads times when it changes. "Book with Dr X" can also pass `dentistId` to `<SlotPicker>`.

## V3-2 · Accept V3 fields in the booking function — `functions/api/book.ts` + `src/lib/booking.ts` (V1)

`/video-consult/` and `/international/` post to `/api/book` with V1's field names (`name`, `phone`, `concern`, `time`, `consent`, `reminders`, `lang`, `company`, `elapsed`) plus `type`, `slot`, `slot_label`, `timezone`, `topic`, `arrive`, `leave`, `contact_time`. Today the function drops those and rejects non-Indian numbers.

`src/lib/booking.ts`:

```ts
import { normalizeIntlPhone } from './scheduling/request';
// BookingRequest.phone: 10 digits, or E.164 ("+971501234567") for video / patients-abroad requests.

export function validateBooking(raw, todayIso, opts: { allowInternational?: boolean } = {}) {
  …
  const phone = normalizeIndianMobile(rawPhone) ?? (opts.allowInternational ? normalizeIntlPhone(rawPhone) : null);
```

`functions/api/book.ts`:

```ts
import { extrasEmailLines, parseRequestExtras } from '../../src/lib/scheduling/request';
…
  const extras = parseRequestExtras(raw);
  if (!extras.ok) return reply(request, 400, { ok: false, errors: extras.errors }, `${base}/book/?error=1#form`);
  const result = validateBooking(raw, clinicToday(), { allowInternational: extras.data.type !== 'clinic' });
  …
    const sent = await deliver(env, composeEmail(result.data, undefined, extrasEmailLines(extras.data)));

export function composeEmail(b: BookingRequest, now = new Date(), extra: string[] = []) {
  const intl = b.phone.startsWith('+');
  const phone = intl ? b.phone : `+91 ${b.phone.slice(0, 5)} ${b.phone.slice(5)}`;
  …
    `WhatsApp:        https://wa.me/${intl ? b.phone.slice(1) : `91${b.phone}`}`,
    …extra,            // after "Preferred time"
```

`parseRequestExtras` validates every extra against fixed lists (no free text); unit tests: `tests/unit.spec.ts`.

## V3-3 · Analytics in the layout — `src/layouts/BaseLayout.astro` (V1)

```astro
import Analytics from '../components/features/Analytics.astro';
…
    <StickyActionBar … />
    <Analytics />
  </body>
```

## V3-4 · Count fetch() form submits — `src/components/booking/BookingForm.astro` (V1)

After a successful send, just before `location.assign(form.dataset.received ?? '/book/received/')`:

```ts
form.dispatchEvent(new CustomEvent('clinic:form-sent', { bubbles: true }));
```

Optional, any page: `data-track="directions"` on "Get directions" buttons whose href isn't a Google Maps / Mappls URL.

## V3-5 · Server function for slots — `/api/slots` (V1)

`handleSlotsRequest` is a plain web-standard `Request` → `Response` function; V1's Vercel Function (region `bom1`) only wraps it:

```ts
import { handleSlotsRequest } from '<relative path>/src/lib/scheduling/handler';
import { createServerAdapter } from '<relative path>/src/lib/scheduling/server';

// Vercel Function, web signature (api/slots.ts) …
export const GET = (request: Request) => handleSlotsRequest(request, createServerAdapter(process.env));
// … or an Astro endpoint with the Vercel adapter (src/pages/api/slots.ts, `export const prerender = false`):
// export const GET: APIRoute = ({ request }) => handleSlotsRequest(request, createServerAdapter(process.env));
```

Answer 404 while `features.slotPicker` is off, as the Cloudflare version did. **Events:** removed on 16 Dec 2026. `functions/api/event.ts` imported `handleEventRequest`, which no longer exists, and V1 is deleting that file. No replacement is needed.

## V3-6 · Estimator on the Fees page — `src/components/pages/FeesPage.astro` (V1)

```astro
import CostEstimator from '../features/CostEstimator.astro';
…
<!-- after the fee table's section, before "Payment" -->
<Container class="py-8"><CostEstimator lang={lang} /></Container>
```

It reads the same `treatments` collection as the fee table and doesn't repeat the consultation fee (it points to the top of the table).

## V3-7 · Links to the new pages — `src/components/layout/Footer.astro` (V1)

```astro
import { features } from '../../config/features';
…
{features.videoConsult && <li><a href="/video-consult/">Video consultation</a></li>}
{features.internationalPage && <li><a href="/international/">Patients from abroad</a></li>}
```

`/register/` is never linked from the site; its link is sent after an appointment is confirmed.

## V3-8 · WhatsApp templates — `src/lib/whatsapp.ts` (V1)

So V3 pages use `waMessages` like every other page:

```ts
video: () => `Hello ${site.name}, I'd like to ask about a video consultation. Preferred day/time: `,
international: () => `Hello ${site.name}, I live outside India and would like to plan a visit. Preferred day/time: `,
// hi
video: () => `नमस्ते ${site.name}, मुझे वीडियो कंसल्टेशन के बारे में पूछना है। पसंदीदा दिन/समय: `,
international: () => `नमस्ते ${site.name}, मैं भारत से बाहर रहता/रहती हूँ और विज़िट प्लान करना चाहता/चाहती हूँ। पसंदीदा दिन/समय: `,
```

(Hindi: fluent-speaker review; prefer a gender-neutral phrasing such as "मैं भारत से बाहर रहते हुए विज़िट प्लान करना चाहूँगा/चाहूँगी" if the reviewer has a better one.)

## V3-9 · Sitemap exclusions — `src/pages/sitemap.xml.ts` (V1)

```ts
const exclude = [/^\/styleguide\/$/, /\/book\/received\/$/, /^\/404\/$/, /^\/hi\//, /^\/v3-preview\//, /^\/register\//, /^\/admin\//];
```

(Only matters once those flags are on; while off the routes don't exist.)

## V3-10 · Underline links in text — `src/styles/global.css` (V1)

**Applied on the V3 branch (1 Dec 2026, with the user's OK).** Nothing left for V1 to do.

axe `link-in-text-block` (WCAG 1.4.1): Tailwind's reset removes link underlines, and teal vs body text isn't enough on its own.

```css
a { text-decoration-line: underline; }
```

Buttons and nav items already set `no-underline`.

## V3-11 · Style guide swatch contrast — `src/pages/styleguide.astro` (V1)

**Applied on the V3 branch (1 Dec 2026, with the user's OK).** Nothing left for V1 to do.

White hex label on the `line-strong` swatch is 3.74:1 at 18 px semibold. Make swatch labels large text (3:1 threshold): `'flex h-20 items-end p-3 text-h3 font-bold'`. Then remove the `/styleguide/` entry from `KNOWN` in `tests/a11y.spec.ts`.

## V3-12 · CMS clinic settings — `src/config/site.ts` (V1)

The CMS edits `src/data/clinic.json` (fields mirror `site`). For the CMS to change the website, `site.ts` must read that JSON and convert three Decap shapes: hours as `{open, close}` objects → `[open, close]` pairs; `""` → `null` for cleared numbers/strings; access `yes` / `no` / `not-confirmed` → `true` / `false` / `null`. Only needed before the `cms` flag goes on; V3 can write the converter after the merge.

## V3-13 · Empty optional fields from the CMS — `src/collections/core.ts` (V1), `src/collections/library.ts` (V2)

Decap saves a cleared optional number as `""` and a cleared dropdown/relation as `null`. Wrap optional fields so these mean "not set", e.g. `z.preprocess((v) => (v === '' || v === null ? undefined : v), z.number().int().optional())`. Only needed before the `cms` flag goes on.

## V3-14 · Privacy notice paragraphs — `src/pages/privacy.astro` + `/hi/privacy/` (V1)

When `videoConsult`, `internationalPage` or `preVisitForm` goes on: add what those forms collect, the video platform as a processor, and the registration form's retention (see pre-visit-data-flow.md). Keep `site.lastUpdated` as the notice version.

## V3-15 · Layout shift from the open/closed status — `src/components/layout/UtilityBar.astro` (V1)

**Applied on the V3 branch (1 Dec 2026, with the user's OK).** Nothing left for V1 to do.

Found by `npm run lighthouse`: on a 412 px phone the utility bar is 42.5 px with the static "Clinic hours" label and 69 px once the script swaps in "Open now · until 9:00 pm", so everything below moves ~26 px. When the swap lands after first paint, CLS is ≈ 0.15 (budget 0.05). It happens on `main` and on V1's branch, on whichever pages the timing catches. Fix: give the status its own line on small screens so the bar's height doesn't depend on the text.

```astro
<p class="flex basis-full items-center gap-2 sm:basis-auto" data-open-status data-lang={lang}>
```

Measured: 69 px for every label with this change.

## V3-16 · Dentist card definition list — `src/components/dentist/DentistCard.astro` (V1)

**Applied on the V3 branch (1 Dec 2026, with the user's OK).** Nothing left for V1 to do.

axe `definition-list` + `dlitem` on `/`, `/hi/` and `/dentists/`: inside the card's `<dl class="space-y-3">`, a `<dt>`/`<dd>` pair sits in a wrapper that isn't a direct `<div>` child of the `<dl>` (or a `<dt class="sr-only">` sits outside it). Each group must be `<dl><div><dt>…</dt><dd>…</dd></div>…</dl>` with nothing else between.

## V3-17 · Scrollable tables need keyboard access — treatment template tables (V1)

**Applied on the V3 branch (1 Dec 2026, with the user's OK).** Nothing left for V1 to do.

axe `scrollable-region-focusable` on 8 treatment pages, and on the same 8 Hindi treatment pages once V2's `/hi/treatments/` land (shared template): the `overflow-x-auto` wrapper around the comparison/fee table can't be reached by keyboard. Add `tabindex="0" role="region" aria-labelledby="<the table's heading id>"` to the wrapper (as `/international/` does).

## V3-18 · Analytics paragraph in the privacy notice — `src/pages/privacy.astro` + `src/pages/hi/privacy.astro` (V1)

The paragraph shown when `features.analytics` is on still names Cloudflare Web Analytics. Replace it. Only needed before the flag goes on; Vercel also belongs in the processor table, which V1 is already updating for hosting.

English:

> We count page visits, and taps on the Call, WhatsApp, directions and form buttons, with Vercel Web Analytics. It does not use cookies and does not collect your name, phone number, what you type in a form or health details. It records the page address (without anything after a "?"), your approximate location (city), and your browser and device type; anything that could tell one visitor from another is discarded within 24 hours.

Hindi (draft, needs a check by a fluent speaker):

> हम Vercel Web Analytics से पेज विज़िट और कॉल, WhatsApp, रास्ता और फ़ॉर्म बटन पर टैप गिनते हैं। यह कुकीज़ इस्तेमाल नहीं करता और आपका नाम, फ़ोन नंबर, फ़ॉर्म में लिखी बातें या सेहत की जानकारी नहीं लेता। यह पेज का पता ("?" के बाद का हिस्सा छोड़कर), आपका अनुमानित शहर, और ब्राउज़र व डिवाइस का प्रकार दर्ज करता है; किसी विज़िटर को दूसरे से अलग पहचानने वाली कोई भी जानकारी 24 घंटे में हटा दी जाती है।

## For the coordinating session (CLAUDE.md ownership table)

Checked on a throwaway V1 + V3 trial merge (V1 at 66ba13b): with V3-1, 2, 3, 4, 6, 10 and 15 applied as written and every flag on, the build passes and all smoke and feature tests pass (225 passed); the only failures left were V3-16 and V3-17 (axe, V1 markup); V3-10, 11, 15, 16 and 17 are now applied on the V3 branch. Lighthouse on that tree: CLS 0.000 and performance 100 on the pages that had the shift; accessibility 93 on `/` and `/dentists/` until V3-16 is fixed.

V3 also owns: `src/pages/v3-preview/`, `src/pages/admin/` (the CMS moved from `public/admin/` to gated routes so `/admin/` doesn't exist with the flag off), `docs/v3/`, `tests/.gitignore`.
