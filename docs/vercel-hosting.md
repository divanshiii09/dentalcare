# Hosting on Vercel

Owner: V1. Nothing here has been created, linked or deployed. Every step under "Before launch" needs the user's go-ahead.

## What runs where

- **Pages:** `npm run build` prerenders every page to static HTML in `dist/`, as before (76 pages with every V3 flag off). The Vercel adapter (`@astrojs/vercel`) copies them to `.vercel/output/static/`.
- **Code, only under `/api/`:**
  - `src/pages/api/book.ts` handles `POST /api/book/`.
  - `src/pages/api/slots.ts` handles `GET /api/slots/`, the V3 slot picker. It answers `404` while `slotPicker` is off.
  - Both are bundled into one Vercel Function, `.vercel/output/functions/_render.func/`: Node.js 24, region **`bom1` (Mumbai)**, `maxDuration` 15 s.
- **No database.** The function emails the front desk and stores nothing.
- **What `astro.config.mjs` adds on top of the adapter:**
  - It writes `"regions": ["bom1"]` into the function's `.vc-config.json`. The adapter has no region option.
  - It drops the adapter's function routes for `/_image/` and `/_server-islands/`. The site uses neither, so every path outside `/api/` is a static file or the static 404 page.
- **Trailing slashes:** the adapter writes `308` redirects into `.vercel/output/config.json`, for example `/fees` → `/fees/` and `/api/book` → `/api/book/`.
  - A `308` keeps the method and the body. The forms, which post to `/api/book`, still work, with one extra round trip.
  - Posting straight to `/api/book/` would save that round trip. That means changing the booking form's action and V3's `featureSettings.requestEndpoint` / `slotPicker.endpoint`, which changes page HTML, so it is left for a separate change.
- **Origin check:** Astro's built-in check (`security.checkOrigin`) is off. `/api/book` does its own, which allows `ALLOWED_ORIGINS` and answers in the form's JSON or redirect format.

## What `POST /api/book/` does

The function runs these steps in order:

1. **Same-origin check.**
2. **8 KB body limit.**
3. **Bot check:** a honeypot field plus time-to-fill. Bots get a normal "ok" and nothing is sent.
4. **Rate limit per IP:** 5 per 10 minutes, counted inside one function instance, so it is approximate. The Firewall rule below is the real limit.
5. **Validation** with the same rules as the browser (`src/lib/booking.ts`).
6. **Email** to the front desk through the HTTPS email API.
7. **Reply:** JSON (`{ ok: true }`) for the enhanced form, or a `303` to `/book/received/` for the no-JavaScript form.

It never logs names, phone numbers or concerns.

Error replies:

| Situation | Status |
|---|---|
| Wrong origin | `403` |
| Body too large | `413` |
| Invalid input | `400` |
| Rate-limited | `429` |
| No email configured | `503` |
| Email API failed or timed out (10 s) | `502` |

The no-JavaScript form gets a `303` back to `/book/?error=1#form` instead. Either way, the patient is told to call or WhatsApp, so a request is never silently lost.

V3's `videoConsult`, `internationalPage` and `slotPicker` flags change what the function accepts. With any of them on, it also reads their fixed-list fields (`src/lib/scheduling/request.ts`) and accepts a non-Indian mobile for `type=video` or `type=international`. With them off, those fields are ignored.

## Environment variables

Set these in the Vercel project → Settings → Environment Variables (Production). Mark `MAIL_API_KEY` and `PMS_API_KEY` as Sensitive. Never commit values. For local runs, see `.env.example`.

| Variable | Needed | What it is |
|---|---|---|
| `MAIL_API_URL` | Yes | HTTPS endpoint of the email API. It must accept Resend-compatible JSON `{ from, to: [..], subject, text }` with `Authorization: Bearer <key>`, for example `https://api.resend.com/emails`. CLIENT: pick the provider. It is a DPDP processor, so it goes in the privacy notice. |
| `MAIL_API_KEY` | Yes | API key for that service (Sensitive). |
| `MAIL_FROM` | Yes | Sender on the clinic's domain, verified with the provider (SPF/DKIM). |
| `MAIL_TO` | Yes | Front-desk inbox. |
| `ALLOWED_ORIGINS` | No | Comma-separated extra origins allowed to post, if more than one hostname serves the site. It is better to redirect `www` ↔ apex in Vercel → Domains. |
| `DEV_ACCEPT` | Never on Vercel | `1` accepts requests without sending email. For local tests only. |
| `SCHEDULING_ADAPTER`, `PMS_API_URL`, `PMS_API_KEY` | V3, later | Slot picker backend (`docs/v3/scheduling.md`). |
| `V3_FEATURES` | Never in Production | Preview and test override for the flags. The pages read it at build time and the function at run time. Vercel applies a variable to both, so they agree. |

Without the four `MAIL_*` values the endpoint answers `503`.

## Firewall rate-limit rule (set up before launch)

In the Vercel dashboard, go to the project → Firewall → Configure → New Rule:

- **Name:** Booking form rate limit
- **If:** Request Path **equals** `/api/book/`, and Method equals `POST`. Use the slash version: the `308` hop from `/api/book` is not counted then.
- **Then:** Rate Limit, fixed window of 10 minutes, 5 requests, keyed on IP address, action Too Many Requests (`429`).

Rate limiting is available on all plans, but billed by usage. Pro allows up to 40 rate-limit rules. The function's own count stays as a second layer.

## Plan

Vercel's free Hobby plan is for non-commercial personal use only. The clinic's live site needs **Pro**, or the team's existing Pro team.

## Before launch (needs the user's go-ahead: outward-facing)

1. **Create or choose the Pro team and project**, and import the repository:
   - Framework preset: Astro
   - Build command: `npm run build`
   - Node.js 24.x
   - Vercel picks up `.vercel/output/` from the build. There is no `vercel.json`.
2. **Pick the email provider** and verify the sender domain. Set the four `MAIL_*` variables.
3. **Add the Firewall rule** above.
4. **Connect the domain**, set `site` in `astro.config.mjs`, and redirect `www` ↔ apex.
5. **Update the privacy notice and bump the date:**
   - Name the email provider in the privacy notice: `/privacy/` and `/hi/privacy/`, in the processor table and in "Where your request goes".
   - Bump `site.lastUpdated`. The footer shows it on every page.
6. **Check the function region.** After the first deploy, look at the deployment → Functions. It should show `bom1` (Mumbai). If it does not, set Settings → Functions → Function Region to Mumbai.
7. **Send one real test request** and confirm the email arrives.

## Testing locally (no Vercel account)

Build the site:

```bash
npm run build
```

This writes two outputs:

- `dist/`: the static pages. V3's checks and tests read these.
- `.vercel/output/`: the deployable bundle. It holds the `config.json` routes, `static/`, and `functions/_render.func/`, whose `.vc-config.json` lists the region.

The built function can be called from Node without Vercel. Set `DEV_ACCEPT=1`, or `MAIL_*` pointing at a local mock, in the environment first:

```js
const fn = (await import('./.vercel/output/functions/_render.func/.vercel/output/server/entry.mjs')).default;
const res = await fn.fetch(new Request('https://clinic.example/api/book/', {
  method: 'POST',
  headers: { accept: 'application/json', 'content-type': 'application/x-www-form-urlencoded' },
  body: 'name=Test+Patient&phone=98765+43210&consent=yes&elapsed=9000',
}));
```

Other local options:

- **`astro dev`** serves `/api/book/` too. Pass the variables on the command line, for example `DEV_ACCEPT=1 npm run dev -- --port 4321 --ignore-lock`. The forms post to `/api/book` without the slash, though, and `astro dev` answers that with `404` rather than a `308`. So in dev the form shows its "could not send" message. Test the endpoint at `/api/book/` directly, or use the built function as above.
- **`npm run preview`** serves the static pages in `dist/` with `scripts/serve.mjs`, without `/api/`. The Vercel adapter does not support `astro preview`.
- **`vercel dev` and `vercel build`** need `vercel link`, so they wait until the project exists.
