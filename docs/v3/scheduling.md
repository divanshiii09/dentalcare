# Slot picker and the practice-management software

Flag: `slotPicker`. Report §5 decided **no live slot picker at launch**: the picker goes on only when the clinic's practice-management software (PMS) exposes its live diary. Even then every request is still confirmed by a person on WhatsApp or by phone.

## How it fits together

```
Browser (/book/, /video-consult/)          Vercel Function (bom1, V1)              Clinic PMS
SlotPicker ── GET /api/slots?from&days ──▶ /api/slots ───────────────────────────▶ vendor API
           ◀─ { days: [{date, closed, slots}] } (handleSlotsRequest + adapter)
form POST /api/book (slot, slot_label) ──▶ /api/book ── email to front desk
                                            (optional: adapter.holdSlot)
```

- The browser never talks to the PMS: the API key stays in the Vercel Function as a Sensitive environment variable.
- Availability requests carry no personal data (dates, optional dentist id, clinic/video).
- The form sends `slot` (opaque id, e.g. `2026-12-01T10:30+05:30`) and `slot_label` ("Tuesday, 1 December, 10:30 am IST"). V1's function adds them to the front-desk email via `src/lib/scheduling/request.ts`.
- If live times can't load (error, 8 s timeout, nothing available), the picker shows a plain message and reveals V1's "Preferred day / time" chips instead. Without JavaScript the chips show from the start.

## Files

| File | Role |
|---|---|
| `src/lib/scheduling/types.ts` | `SchedulingAdapter` interface: `getAvailability(query)` and optional `holdSlot(...)` |
| `src/lib/scheduling/mock.ts` | Sample availability from the weekly hours in `site.ts`; about a third of slots shown as taken, deterministically. Design and tests only |
| `src/lib/scheduling/http.ts` | Browser adapter that calls `/api/slots` and validates the reply |
| `src/lib/scheduling/handler.ts` | `handleSlotsRequest(request, adapter)`, a plain `Request` → `Response` function that V1's Vercel Function calls: validates the query, 503 on failure, `no-store` |
| `src/lib/scheduling/server.ts` | `createServerAdapter(env)`: picks the adapter from `SCHEDULING_ADAPTER` |
| `src/lib/scheduling/request.ts` | Extra booking fields (`type`, `slot`, `timezone`, …) and email lines for V1's `/api/book` |
| `src/components/features/SlotPicker.astro` | Flag gate (renders nothing, not even its script, when off) |
| `src/components/features/slot-picker/SlotPickerWidget.astro` | The picker |

## Connecting the clinic's software

1. Ask the clinic which software runs its diary and whether it has an API (progress.md → Client inputs). Indian dental software varies; many have no public API, in which case the picker stays off.
2. Add `src/lib/scheduling/<vendor>.ts` implementing `SchedulingAdapter`:
   - `getAvailability({ from, days, dentistId?, mode? })` returns one entry per day, `closed: true` for weekly offs and holidays, and **free** slots only, as clinic-time `HH:MM`.
   - `holdSlot` (optional) places a tentative hold with an opaque request reference. Never send the patient's name or phone to the hold call; the front desk links the hold to the patient when confirming.
3. Return it from `createServerAdapter` when `env.SCHEDULING_ADAPTER === '<vendor>'`; set `PMS_API_URL` / `PMS_API_KEY` as Sensitive environment variables in the Vercel project (ask the user before touching the Vercel account).
4. V1's `/api/slots` Vercel Function passes its environment to `createServerAdapter` (V1 owns the function files).
5. Set `featureSettings.slotPicker.adapter = 'http'`, match `slotMinutes` to the diary, then switch the flag on.
6. Run `npm run test:features` and check `/book/` on a phone.

## Accessibility

Date tabs follow the WAI-ARIA tabs pattern (arrow keys, Home/End, roving tabindex). Times are native radio buttons grouped in fieldsets per part of the day, so screen readers announce "Morning, 4 times". The selection is announced in a polite live region and shown with a tick and tint, not colour alone. All targets are ≥ 48 px. Sunday shows "Closed" and a full day shows "Full".
