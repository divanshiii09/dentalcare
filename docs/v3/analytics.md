# Analytics

Flag: `analytics`. Cookieless, no ad pixels, no personal or health data (CLAUDE.md → Analytics & privacy; report §9). No cookie banner is needed.

## Two parts

1. **Cloudflare Web Analytics** (page views + Core Web Vitals). Cookieless and aggregate. Either:
   - set `featureSettings.analytics.cfBeaconToken` (Cloudflare dashboard → Web Analytics → Add site), or
   - leave it empty and switch Web Analytics on for the Pages project (Cloudflare injects the beacon).
   Web Analytics does not support custom events, hence part 2.
2. **Tap counts**, first party: `POST /api/event` → Pages Function → Workers Analytics Engine dataset (binding `CLINIC_EVENTS`). No IP address or identifier is stored.

Both stop when the browser sends Global Privacy Control or Do Not Track. Nothing loads on `/register/`.

## Events (the complete list)

| Event | When | Fields sent |
|---|---|---|
| `call_tap` | Any `tel:` link except the emergency number | `e`, `p`, `l`, `w` |
| `emergency_call_tap` | `tel:` link styled as an emergency (`text-/bg-/border-emergency`) or marked `data-track="emergency"`; or the emergency number when it differs from the main one | `e`, `p`, `l`, `w` |
| `whatsapp_tap` | Any `wa.me` link | `e`, `p`, `l`, `w` |
| `directions_tap` | Google Maps / Mappls link, or any link with `data-track="directions"` | `e`, `p`, `l`, `w` |
| `form_submit` | A form submit that passed validation, or a `clinic:form-sent` event | `e`, `p`, `l`, `w`, `f` |

- `p` page path only (no query string or hash; anything unexpected becomes `/other/`), `l` en/hi, `w` where on the page (sticky-bar, header, utility-bar, footer, page), `f` which form (book, video, international, register, contact, other).
- Never sent: names, phone numbers, form contents, the WhatsApp message text (it can name a treatment), query strings, ids.
- `src/lib/analytics/events.ts` holds the allowlist; the browser and the server both use it, and the server rejects any payload with an extra or unknown field.
- One delegated click listener does all of this, so V1/V2 markup needs no changes. Optional hints: `data-track-place="…"`, `data-track-form="…"`, `data-track="directions"`.
- Forms that send with `fetch()` (V1's booking form) should dispatch `form.dispatchEvent(new CustomEvent('clinic:form-sent', { bubbles: true }))` after a successful send (integration request).

## Setup (ask the user before creating or connecting anything)

1. Domain live on Cloudflare Pages.
2. Web Analytics: token into `featureSettings.analytics.cfBeaconToken`, or switch it on in the Pages project.
3. Analytics Engine dataset bound to the Pages project as `CLINIC_EVENTS` (wrangler.toml `[[analytics_engine_datasets]] binding = "CLINIC_EVENTS" dataset = "clinic_events"`).
4. `functions/api/event.ts` (integration request).
5. Flag on, `npm run test:features`, then check the Web Analytics dashboard.

Example query (Analytics Engine SQL API), taps per event per week:

```sql
SELECT blob1 AS event, blob4 AS place, SUM(_sample_interval) AS taps
FROM clinic_events
WHERE timestamp > NOW() - INTERVAL '7' DAY
GROUP BY event, place ORDER BY taps DESC
```

Budget: the beacon is one third-party script (`static.cloudflareinsights.com`) plus its report, within the "≤ 2 third-party requests" budget. Tap counts are same-origin.
