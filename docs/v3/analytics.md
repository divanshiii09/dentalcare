# Analytics

Flag: `analytics`. Cookieless, no ad pixels, no personal or health data (CLAUDE.md → Analytics & privacy; report §9). No cookie banner is needed.

**Vercel Web Analytics** counts page views and five kinds of taps (custom events). Hosting moved from Cloudflare Pages to Vercel on 16 Dec 2026. The Cloudflare beacon, the `/api/event` endpoint and the Workers Analytics Engine dataset are gone, and V3 runs no server code for analytics.

## How it works

- `src/components/features/Analytics.astro` (placed once in V1's `BaseLayout`) renders nothing, not even a script, when the flag is off or on `/register/`.
- When it is on, `src/lib/analytics/client.ts` first checks the browser's privacy signals. If Global Privacy Control or Do Not Track is set, it stops there: nothing is loaded and nothing is sent.
- Otherwise it sets up Vercel's documented plain-HTML snippet (`window.va` / `window.vaq`) and registers a `beforeSend` hook, then loads `featureSettings.analytics.scriptSrc` (default `/_vercel/insights/script.js`).
- The script is served from the site's own domain, and so is the data it sends (`/_vercel/insights/…`). That makes **0 third-party requests** (budget ≤ 2).
- **Page views**: counted by Vercel's script on every page load.
- **Taps**: one delegated click/submit listener calls `va('event', { name, data })`, Vercel's documented way to send custom events without a framework (vercel.com/docs/analytics/custom-events, "HTML" sections). No npm package is needed.
- **`beforeSend`**: every URL Vercel would record becomes origin + a safe path. Query strings and hashes are removed, and any odd path becomes `/other/`. Events from `/register/` (and `/hi/register/`) return `null`, which drops them. The rules live in `safeUrl()` in `src/lib/analytics/events.ts`.

## Plan needed

| Vercel plan | Page views | Tap events (custom events) |
|---|---|---|
| Hobby | Yes, 50,000 events/month, collection pauses at the limit. Hobby is for non-commercial use only, so it is not an option for the clinic. | **Not available** |
| **Pro** (the live site's plan) | Yes | **Yes**, up to **2 properties per event**. V3 sends at most 2: `place`, plus `form` on form submits. |
| Pro + Web Analytics Plus ($10/month per team), Enterprise | Yes | Yes, up to 8 properties per event |

- **Pricing, from Vercel's limits-and-pricing page (read 16 Dec 2026):** page views and custom events both count as events. On Pro they cost **$0.03 per 1,000 events**. Pro keeps 12 months of reports.
- **Limits:** names, keys and values are at most 255 characters each. Values must be strings, numbers, booleans or null, with no nested objects.

## Events (the complete list)

| Event `name` | When | `data` |
|---|---|---|
| `call_tap` | Any `tel:` link except the emergency number | `place` |
| `emergency_call_tap` | `tel:` link styled as an emergency (`text-/bg-/border-emergency`) or marked `data-track="emergency"`; or the emergency number when it differs from the main one | `place` |
| `whatsapp_tap` | Any `wa.me` link | `place` |
| `directions_tap` | Google Maps / Mappls link, or any link with `data-track="directions"` | `place` |
| `form_submit` | A form submit that passed validation, or a `clinic:form-sent` event | `place`, `form` |

- **`place`** is where on the page the tap was: sticky-bar, header, utility-bar, footer or page.
- **`form`** is which form: book, video, international, register, contact or other.
- **Page and language** come from the page view's URL, which `beforeSend` has already cleaned (`/hi/…` = Hindi).
- **Never sent:** names, phone numbers, form contents, the WhatsApp message text (it can name a treatment), query strings, ids.
- **Allowlist:** `src/lib/analytics/events.ts` (`parseEvent`). The tests check that everything handed to Vercel matches it exactly.
- **No markup changes needed:** the listener means V1/V2 markup needs nothing. Optional hints: `data-track-place="…"`, `data-track-form="…"`, `data-track="directions"`.
- **`fetch()` forms:** forms that send with `fetch()` (V1's booking form) dispatch `form.dispatchEvent(new CustomEvent('clinic:form-sent', { bubbles: true }))` after a successful send. V3-4 is applied.
- **Debug hook:** every event is also dispatched in the page as a `clinic:analytics` DOM event, with no network involved. `/v3-preview/analytics/` shows them.

## Privacy

- **No cookies or storage:** Vercel says Web Analytics uses no third-party cookies. The tests check that no cookie is set at all, and V3 itself stores nothing in the browser.
- **Visitor identity:** Vercel identifies a visitor by a hash of the incoming request, which it discards after 24 hours. It also records country/region/city, browser, OS and device type. The privacy notice must say so (integration request V3-18).
- **Opt-out signals:** Vercel's docs don't mention Do Not Track or Global Privacy Control, so V3 checks them itself before loading anything.
- **Processor:** Vercel. It goes in the privacy notice's processor list, which V1 owns.

## Setup (ask the user before creating or connecting anything)

1. Site deployed on the clinic's Vercel **Pro** project, with the domain connected.
2. Vercel project → **Analytics** tab → Enable, then **redeploy**. The `/_vercel/insights/*` routes exist only after a deployment that follows enabling.
3. If the Analytics tab's HTML snippet shows a project-specific script path instead of `/_vercel/insights/script.js`, put that path in `featureSettings.analytics.scriptSrc`.
4. Privacy notice paragraph (V3-18, V1), then the flag on in `features.ts`.
5. `npm run test:features`, then open the deployed site and check:
   - the browser's Network tab shows the script and a `view` request on the site's own domain;
   - tapping Call shows a `call_tap` event under Analytics → Events within a few minutes.

**Locally and in tests:** `scripts/serve.mjs` answers `/_vercel/insights/*.js` with an empty stand-in script, so nothing is sent anywhere. Calls stay queued in `window.vaq`, which the Playwright tests read. `astro dev` has no such route, so the script request 404s harmlessly there.
