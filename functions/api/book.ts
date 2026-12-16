/**
 * Cloudflare Pages Function: POST /api/book — the appointment request handler (report §5, §9).
 *
 * 1. Accepts only small form posts from our own pages.
 * 2. Drops bots quietly (hidden honeypot field, too-fast submissions) with a normal "ok".
 * 3. Rate-limits by IP (Cloudflare Rate Limiting binding if configured, else an approximate in-memory count).
 * 4. Validates with the same rules as the browser (src/lib/booking.ts), plus the fixed-list extras
 *    sent by V3's video / patients-abroad forms and slot picker (src/lib/scheduling/request.ts).
 * 5. Emails the front desk. Nothing is stored here and no third-party form service is used.
 *    Delivery options (see functions/README.md): a Cloudflare `send_email` binding, or an HTTPS
 *    email API. With neither configured the request FAILS (503) so the patient is told to call,
 *    rather than the request being silently lost.
 * 6. Replies with JSON for the enhanced form, or a 303 redirect for the no-JavaScript form.
 *
 * Never logs names, phone numbers or concerns.
 */
import { concernLabels, MIN_FILL_MS, validateBooking, type BookingRequest } from '../../src/lib/booking';
import { site } from '../../src/config/site';
import { features } from '../../src/config/features';
import { extrasEmailLines, parseRequestExtras, type RequestType } from '../../src/lib/scheduling/request';

interface SendEmailBinding {
  send(message: unknown): Promise<void>;
}
interface RateLimitBinding {
  limit(opts: { key: string }): Promise<{ success: boolean }>;
}

export interface Env {
  /** Cloudflare Email Routing binding (`[[send_email]] name = "SEND_EMAIL"`). */
  SEND_EMAIL?: SendEmailBinding;
  /** HTTPS email API alternative (Resend-compatible JSON: { from, to, subject, text }). */
  MAIL_API_URL?: string;
  MAIL_API_KEY?: string;
  /** Sender and front-desk addresses. */
  MAIL_FROM?: string;
  MAIL_TO?: string;
  /** Cloudflare Rate Limiting binding (`[[unsafe.bindings]] type = "ratelimit"`), optional. */
  RATE_LIMITER?: RateLimitBinding;
  /** Comma-separated origins allowed to post, e.g. "https://www.clinic.in". Unset = same origin only. */
  ALLOWED_ORIGINS?: string;
  /** Local testing only: "1" accepts requests without sending email. Never set in production. */
  DEV_ACCEPT?: string;
}

interface Context {
  request: Request;
  env: Env;
  waitUntil(promise: Promise<unknown>): void;
}

const MAX_BODY = 8 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>(); // approximate: counts within one isolate only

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

async function rateLimited(ip: string, env: Env): Promise<boolean> {
  if (env.RATE_LIMITER) {
    const { success } = await env.RATE_LIMITER.limit({ key: `book:${ip}` });
    return !success;
  }
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function originAllowed(request: Request, env: Env): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // some privacy browsers omit it on same-origin form posts
  const self = new URL(request.url).origin;
  const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return origin === self || allowed.includes(origin);
}

/**
 * V3 request fields are read only while a feature that sends them is on, so with every flag off this
 * function behaves exactly as V1's did (extra fields ignored, Indian mobiles only).
 */
const extrasOn = features.slotPicker || features.videoConsult || features.internationalPage;
const typeOn: Record<RequestType, boolean> = { clinic: true, video: features.videoConsult, international: features.internationalPage };

const timeLabels = { any: 'Any time', morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' } as const;

/** `extra`: lines from V3 forms (request type, chosen slot, time zone…), placed after "Preferred time". */
export function composeEmail(b: BookingRequest, now = new Date(), extra: string[] = []): { subject: string; text: string } {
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

function base64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return (btoa(bin).match(/.{1,76}/g) ?? []).join('\r\n');
}

async function deliver(env: Env, mail: { subject: string; text: string }): Promise<boolean> {
  const from = env.MAIL_FROM;
  const to = env.MAIL_TO;
  if (env.SEND_EMAIL && from && to) {
    const domain = from.split('@')[1] ?? 'localhost';
    const raw = [
      `From: ${site.name.replace(/[^\x20-\x7e]/g, '')} website <${from}>`,
      `To: ${to}`,
      `Subject: ${mail.subject}`,
      `Date: ${new Date().toUTCString()}`,
      `Message-ID: <${crypto.randomUUID()}@${domain}>`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      base64Utf8(mail.text),
    ].join('\r\n');
    // @ts-expect-error — runtime module provided by the Cloudflare Workers runtime.
    const { EmailMessage } = await import('cloudflare:email');
    await env.SEND_EMAIL.send(new EmailMessage(from, to, raw));
    return true;
  }
  if (env.MAIL_API_URL && env.MAIL_API_KEY && from && to) {
    const res = await fetch(env.MAIL_API_URL, {
      method: 'POST',
      headers: { authorization: `Bearer ${env.MAIL_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from, to: [to], subject: mail.subject, text: mail.text }),
    });
    return res.ok;
  }
  return false;
}

export async function onRequestPost({ request, env }: Context): Promise<Response> {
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

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  if (await rateLimited(ip, env)) return reply(request, 429, { ok: false, error: 'rate_limited' }, `${base}/book/?error=1#form`);

  // V3 extras (type, slot, time zone, video topic, travel dates): fixed lists only, no free text.
  const extras = extrasOn ? parseRequestExtras(raw) : null;
  if (extras && !extras.ok) return reply(request, 400, { ok: false, errors: extras.errors }, `${base}/book/?error=1#form`);
  const type = extras?.data.type ?? 'clinic';
  if (!typeOn[type]) return reply(request, 400, { ok: false, errors: { type: 'invalid' } }, `${base}/book/?error=1#form`);
  // Numbers from abroad only on the video / patients-abroad forms; the clinic form stays Indian-only.
  const result = validateBooking(raw, clinicToday(), { allowInternational: type !== 'clinic' });
  if (!result.ok) return reply(request, 400, { ok: false, errors: result.errors }, `${base}/book/?error=1#form`);

  try {
    const sent = await deliver(env, composeEmail(result.data, undefined, extras ? extrasEmailLines(extras.data) : []));
    if (!sent && env.DEV_ACCEPT !== '1') {
      console.error('book: no delivery configured (set SEND_EMAIL or MAIL_API_URL/MAIL_API_KEY, MAIL_FROM, MAIL_TO)');
      return reply(request, 503, { ok: false, error: 'unavailable' }, `${base}/book/?error=1#form`);
    }
  } catch (err) {
    console.error('book: delivery failed', err instanceof Error ? err.name : 'unknown');
    return reply(request, 502, { ok: false, error: 'delivery_failed' }, `${base}/book/?error=1#form`);
  }
  return reply(request, 200, { ok: true }, received);
}

/** Anything other than POST: send people to the form. */
export function onRequest({ request }: Context): Response {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { allow: 'POST' } });
  return new Response(null, { status: 303, headers: { location: new URL('/book/', request.url).toString() } });
}
