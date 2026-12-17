/**
 * POST /api/book — the appointment request handler (report §5, §9). The only part of the site that
 * runs on a server: a Vercel Function in Mumbai (bom1), rendered on demand (`prerender = false`).
 * Every page stays prerendered static HTML. Setup, env vars and the Firewall rule: docs/vercel-hosting.md.
 *
 * 1. Accepts only small form posts from our own pages.
 * 2. Drops bots quietly (hidden honeypot field, too-fast submissions) with a normal "ok".
 * 3. Rate-limits by IP: an approximate in-memory count per function instance. The real limit is a
 *    Vercel Firewall rate-limit rule on /api/book (docs/vercel-hosting.md).
 * 4. Validates with the same rules as the browser (src/lib/booking.ts), plus the fixed-list extras
 *    sent by V3's video / patients-abroad forms and slot picker (src/lib/scheduling/request.ts).
 * 5. Emails the front desk through an HTTPS email API (MAIL_API_URL, MAIL_API_KEY, MAIL_FROM, MAIL_TO)
 *    and, from V4, saves the request to the appointment desk's database (Supabase, Mumbai) when
 *    PUBLIC_SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set (src/lib/desk/server/, docs/desk/setup.md).
 *    Both run side by side: the request succeeds if EITHER the email or the database took it, so one
 *    failing never loses a request the other accepted. No third-party form service is used. With
 *    neither configured the request FAILS (503) so the patient is told to call, rather than the request
 *    being silently lost.
 * 6. Replies with JSON for the enhanced form, or a 303 redirect for the no-JavaScript form.
 *
 * Never logs names, phone numbers or concerns.
 */
import type { APIRoute } from 'astro';
import { concernLabels, MIN_FILL_MS, validateBooking, type BookingRequest } from '../../lib/booking';
import { site } from '../../config/site';
import { features } from '../../config/features';
import { extrasEmailLines, parseRequestExtras, type RequestExtras, type RequestType } from '../../lib/scheduling/request';
import { readDeskEnv } from '../../lib/desk/server/env.ts';
import { saveWebsiteRequest } from '../../lib/desk/server/save.ts';

export const prerender = false;

export interface Env {
  /** HTTPS email API (Resend-compatible JSON: { from, to, subject, text }, Bearer key). */
  MAIL_API_URL?: string;
  MAIL_API_KEY?: string;
  /** Sender and front-desk addresses. */
  MAIL_FROM?: string;
  MAIL_TO?: string;
  /** Comma-separated origins allowed to post, e.g. "https://www.clinic.in". Unset = same origin only. */
  ALLOWED_ORIGINS?: string;
  /** Local testing only: "1" accepts requests without sending email. Never set in production. */
  DEV_ACCEPT?: string;
}

/** Read at request time from the function's environment (Vercel project → Settings → Environment Variables). */
function readEnv(): Env {
  const e = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env ?? {};
  return {
    MAIL_API_URL: e.MAIL_API_URL,
    MAIL_API_KEY: e.MAIL_API_KEY,
    MAIL_FROM: e.MAIL_FROM,
    MAIL_TO: e.MAIL_TO,
    ALLOWED_ORIGINS: e.ALLOWED_ORIGINS,
    DEV_ACCEPT: e.DEV_ACCEPT,
  };
}

const MAX_BODY = 8 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const MAIL_TIMEOUT_MS = 10_000;
const hits = new Map<string, number[]>(); // approximate: counts within one function instance only

function clinicToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: site.timeZone }).format(now);
}

function wantsJson(request: Request): boolean {
  return (request.headers.get('accept') ?? '').includes('application/json');
}

function reply(request: Request, status: number, body: Record<string, unknown>, redirectTo: string): Response {
  if (wantsJson(request)) {
    return new Response(JSON.stringify(body), {
      status,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
  return new Response(null, { status: 303, headers: { location: new URL(redirectTo, request.url).toString(), 'cache-control': 'no-store' } });
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

/**
 * Our own same-origin check (Astro's built-in one is off in astro.config.mjs, because it would
 * reject ALLOWED_ORIGINS and answer with plain text instead of the form's JSON / redirect).
 */
function originAllowed(request: Request, env: Env): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // some privacy browsers omit it on same-origin form posts
  const self = new URL(request.url).origin;
  const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return origin === self || allowed.includes(origin);
}

/** The visitor's IP, for the rate limit only (never logged or emailed). */
function ipOf(context: { clientAddress: string }): string {
  try {
    return context.clientAddress || 'unknown';
  } catch {
    return 'unknown'; // Astro throws when the host gives no address (local tests)
  }
}

/**
 * V3 request fields are read only while a feature that sends them is on, so with every flag off this
 * function behaves exactly as V1's did (extra fields ignored, Indian mobiles only).
 */
const extrasOn = features.slotPicker || features.videoConsult || features.internationalPage;
const typeOn: Record<RequestType, boolean> = { clinic: true, video: features.videoConsult, international: features.internationalPage };

const timeLabels = { any: 'Any time', morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' } as const;

/** `extra`: lines from V3 forms (request type, chosen slot, time zone…), placed after "Preferred time". */
function composeEmail(b: BookingRequest, now = new Date(), extra: string[] = []): { subject: string; text: string } {
  const when = new Intl.DateTimeFormat('en-IN', { timeZone: site.timeZone, dateStyle: 'medium', timeStyle: 'short' }).format(now);
  const day =
    b.day === 'earliest'
      ? 'Earliest available'
      : new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(
          new Date(`${b.day}T00:00:00Z`),
        );
  const intl = b.phone.startsWith('+'); // E.164 from a V3 video / patients-abroad request
  const phone = intl ? b.phone : `+91 ${b.phone.slice(0, 5)} ${b.phone.slice(5)}`;
  const lines = [
    'New appointment request from the website',
    '',
    `Name:            ${b.name}`,
    `Mobile:          ${phone}`,
    `WhatsApp:        https://wa.me/${intl ? b.phone.slice(1) : `91${b.phone}`}`,
    `Concern:         ${b.concern ? concernLabels.en[b.concern] : 'Not given'}`,
    `Preferred day:   ${day}`,
    `Preferred time:  ${timeLabels[b.time]}`,
    ...extra,
    `Dentist:         ${b.dentist ?? 'No preference'}`,
    `Page language:   ${b.lang === 'hi' ? 'Hindi' : 'English'}`,
    '',
    `Consent to arrange this appointment: Yes (${when} IST, notice version ${site.lastUpdated})`,
    `Check-up reminders on WhatsApp/SMS:  ${b.reminders ? 'Yes' : 'No'}`,
    '',
    `Please confirm the exact time by WhatsApp or phone ${site.confirmWithin.en}.`,
    'Privacy: delete this email after 90 days if the request does not become a visit.',
  ];
  // Subject carries no name or health details.
  return { subject: `Appointment request (website) - ${when}`, text: lines.join('\r\n') };
}

/** false = no delivery configured. Throws on a network error or timeout. */
async function deliver(env: Env, mail: { subject: string; text: string }): Promise<boolean> {
  const { MAIL_API_URL: url, MAIL_API_KEY: key, MAIL_FROM: from, MAIL_TO: to } = env;
  if (!url || !key || !from || !to) return false;
  const res = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject: mail.subject, text: mail.text }),
    signal: AbortSignal.timeout(MAIL_TIMEOUT_MS),
  });
  if (!res.ok) {
    console.error('book: mail API answered', res.status);
    throw new Error('mail API error');
  }
  return true;
}

/** Error name (or our own code-only message) for the log: never the request's contents. */
function errName(err: unknown): string {
  if (!(err instanceof Error)) return 'unknown';
  return err.message.startsWith('desk save failed') ? err.message : err.name;
}

/** Short admin note for the desk from V3's fixed-list extras (request type, chosen slot). Never health details. */
function deskNote(x: RequestExtras): string | null {
  const parts = [
    x.type === 'video' ? 'Video consultation' : x.type === 'international' ? 'Patient abroad' : null,
    x.slotLabel ? `Asked for ${x.slotLabel}` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(' · ').slice(0, 80) : null;
}

export const POST: APIRoute = async (context) => {
  const { request } = context;
  const env = readEnv();
  const lang = new URL(request.url).searchParams.get('lang') === 'hi' ? 'hi' : 'en';
  const prefix = lang === 'hi' ? '/hi' : '';

  if (!originAllowed(request, env)) return reply(request, 403, { ok: false, error: 'origin' }, `${prefix}/book/?error=1#form`);
  const length = Number(request.headers.get('content-length') ?? '0');
  if (length > MAX_BODY) return reply(request, 413, { ok: false, error: 'too_large' }, `${prefix}/book/?error=1#form`);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply(request, 400, { ok: false, error: 'bad_request' }, `${prefix}/book/?error=1#form`);
  }
  const raw: Record<string, string> = {};
  for (const [k, v] of form.entries()) if (typeof v === 'string') raw[k] = v.slice(0, 200);
  const formLang = raw.lang === 'hi' ? 'hi' : 'en';
  const base = formLang === 'hi' ? '/hi' : '';
  const received = `${base}/book/received/`;

  // Bots: honeypot filled, or submitted faster than a person could. Pretend success.
  const elapsed = Number(raw.elapsed);
  if (raw.company || (raw.elapsed && Number.isFinite(elapsed) && elapsed < MIN_FILL_MS)) {
    return reply(request, 200, { ok: true }, received);
  }

  if (rateLimited(ipOf(context))) return reply(request, 429, { ok: false, error: 'rate_limited' }, `${base}/book/?error=1#form`);

  // V3 extras (type, slot, time zone, video topic, travel dates): fixed lists only, no free text.
  const extras = extrasOn ? parseRequestExtras(raw) : null;
  if (extras && !extras.ok) return reply(request, 400, { ok: false, errors: extras.errors }, `${base}/book/?error=1#form`);
  const type = extras?.data.type ?? 'clinic';
  if (!typeOn[type]) return reply(request, 400, { ok: false, errors: { type: 'invalid' } }, `${base}/book/?error=1#form`);
  // Numbers from abroad only on the video / patients-abroad forms; the clinic form stays Indian-only.
  const result = validateBooking(raw, clinicToday(), { allowInternational: type !== 'clinic' });
  if (!result.ok) return reply(request, 400, { ok: false, errors: result.errors }, `${base}/book/?error=1#form`);

  // Email and database side by side; either one taking the request is enough.
  const b = result.data;
  const [mail, saved] = await Promise.allSettled([
    deliver(env, composeEmail(b, undefined, extras ? extrasEmailLines(extras.data) : [])),
    saveWebsiteRequest(readDeskEnv(), {
      name: b.name,
      phone: b.phone,
      concern: b.concern,
      day: b.day,
      time: b.time,
      dentist: b.dentist,
      reminders: b.reminders,
      lang: b.lang,
      note: extras ? deskNote(extras.data) : null,
    }),
  ]);
  if (mail.status === 'rejected') console.error('book: delivery failed', errName(mail.reason));
  if (saved.status === 'rejected') console.error('book: saving to the desk failed', errName(saved.reason));
  const accepted = (mail.status === 'fulfilled' && mail.value) || (saved.status === 'fulfilled' && saved.value === 'saved');
  if (accepted) return reply(request, 200, { ok: true }, received);
  if (mail.status === 'rejected' || saved.status === 'rejected') {
    return reply(request, 502, { ok: false, error: 'delivery_failed' }, `${base}/book/?error=1#form`);
  }
  if (env.DEV_ACCEPT !== '1') {
    console.error('book: no delivery configured (set MAIL_API_URL, MAIL_API_KEY, MAIL_FROM, MAIL_TO)');
    return reply(request, 503, { ok: false, error: 'unavailable' }, `${base}/book/?error=1#form`);
  }
  return reply(request, 200, { ok: true }, received);
};

/** Anything other than POST: send people to the form. */
export const ALL: APIRoute = ({ request }) => {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { allow: 'POST' } });
  return new Response(null, { status: 303, headers: { location: new URL('/book/', request.url).toString() } });
};
