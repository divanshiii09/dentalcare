# Pages Functions

`functions/api/book.ts` handles `POST /api/book`, the appointment request form on `/book/`, `/hi/book/` and `/contact/`.

What it does, in order: same-origin check → 8 KB body limit → honeypot + time-to-fill bot check (bots get a normal "ok" and nothing is sent) → rate limit per IP (5 per 10 minutes) → validation with the same rules as the browser (`src/lib/booking.ts`) → email to the front desk → JSON (`{ ok: true }`) for the enhanced form or a `303` to `/book/received/` for the no-JavaScript form. It never logs names, phone numbers or concerns, and stores nothing.

With V3's `videoConsult` / `internationalPage` / `slotPicker` flags on, it also reads their fixed-list fields (`type`, `slot`, `slot_label`, `timezone`, `topic`, `arrive`, `leave`, `contact_time`; `src/lib/scheduling/request.ts`) and accepts a non-Indian mobile, in E.164, only for `type=video` / `type=international`. With those flags off it ignores those fields, exactly as before.

V3 also adds two endpoints, each answering `404` while its flag is off:

- `functions/api/slots.ts`: `GET /api/slots`, free times for the slot picker (flag `slotPicker`, `docs/v3/scheduling.md`).
- `functions/api/event.ts`: `POST /api/event`, first-party tap counts (flag `analytics`; needs the `CLINIC_EVENTS` Analytics Engine binding in `wrangler.toml` when it goes live).

## Before launch (needs the user's go-ahead — outward-facing)

1. **Pick the email delivery** (it is a DPDP "processor", so it goes in the privacy notice):
   - **A. Cloudflare Email Routing** `send_email` binding — uncomment `[[send_email]]` in `wrangler.toml`, verify the front-desk address in Email Routing. Confirm Pages supports the binding for the account at deploy time; if not, deploy the function as a Worker route or use B.
   - **B. An HTTPS email API** (Resend-compatible JSON `{ from, to, subject, text }`) — set `MAIL_API_URL`, and `MAIL_API_KEY` as a secret.
   With neither configured the function answers `503`, and the form tells the patient to call or WhatsApp — a request is never silently lost.
2. Set `MAIL_FROM`, `MAIL_TO` (and `ALLOWED_ORIGINS` if the site has more than one hostname).
3. Optional: a Cloudflare Rate Limiting binding named `RATE_LIMITER`, or a WAF rate-limit rule on `/api/book`. The in-memory fallback only counts requests within one isolate, so it is approximate.
4. If the clinic's practice-management software has an API, add a second delivery step there.

## Testing locally

```bash
npm run build
```

```bash
cp .dev.vars.example .dev.vars
```

```bash
npx wrangler pages dev dist
```

`DEV_ACCEPT=1` accepts requests without sending email. `astro dev` alone has no `/api/book`, so the form shows its "could not send — please call" message there.
