/**
 * Server-side handler for `GET /api/slots`: a plain web-standard `Request` → `Response` function, so it
 * runs unchanged in a Vercel Function (region bom1) or any Fetch-API runtime. V1 owns the function file
 * and wraps it, for example:
 *
 *   // Vercel Function (web signature)        or an Astro endpoint with the Vercel adapter
 *   export const GET = (request: Request) =>  // export const GET: APIRoute = ({ request }) =>
 *     handleSlotsRequest(request, createServerAdapter(process.env));
 *
 * It validates the query, asks the adapter, and returns `{ days: DayAvailability[] }`.
 * No personal data is accepted or returned; responses are never cached by browsers.
 */
import { addDays, clinicToday, daysBetween } from './dates';
import { DATE_RE, MAX_DAYS, type ConsultMode, type SchedulingAdapter } from './types';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export async function handleSlotsRequest(request: Request, adapter: SchedulingAdapter, now = new Date()): Promise<Response> {
  if (request.method !== 'GET') return json({ error: 'method' }, 405);
  const url = new URL(request.url);
  const today = clinicToday(now);
  const from = url.searchParams.get('from') ?? today;
  const days = Number(url.searchParams.get('days') ?? 7);
  const dentistId = url.searchParams.get('dentist') ?? undefined;
  const modeParam = url.searchParams.get('mode') ?? 'clinic';

  if (!DATE_RE.test(from)) return json({ error: 'from' }, 400);
  const offset = daysBetween(today, from);
  if (offset < 0 || offset > 60) return json({ error: 'from' }, 400);
  if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) return json({ error: 'days' }, 400);
  if (dentistId !== undefined && !/^[a-z0-9-]{1,60}$/.test(dentistId)) return json({ error: 'dentist' }, 400);
  if (modeParam !== 'clinic' && modeParam !== 'video') return json({ error: 'mode' }, 400);

  try {
    const result = await adapter.getAvailability({ from, days, dentistId, mode: modeParam as ConsultMode });
    // Never return days outside the window asked for.
    const last = addDays(from, days - 1);
    return json({ days: result.filter((d) => d.date >= from && d.date <= last) });
  } catch {
    // The browser falls back to "preferred day + time" when this fails.
    return json({ error: 'unavailable' }, 503);
  }
}
