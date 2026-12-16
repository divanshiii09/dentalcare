/**
 * The ONLY analytics events the site may send (Vercel Web Analytics custom events), and the
 * page-URL clean-up applied to everything Vercel receives. Used by the browser (client.ts) and the tests.
 *
 * Privacy rules (CLAUDE.md → Analytics & privacy, DPDP):
 * - No names, phone numbers, form contents, treatment choices, free text, query strings or ids.
 * - No cookies, no local storage, no fingerprinting, no per-visitor identifiers set by us.
 * - A custom event is a fixed name plus at most 2 enum-like properties (Vercel Pro allows 2 per
 *   event); anything else is rejected, not trimmed.
 */

export const EVENT_NAMES = ['call_tap', 'emergency_call_tap', 'whatsapp_tap', 'directions_tap', 'form_submit'] as const;
export type EventName = (typeof EVENT_NAMES)[number];

/** Where on the page the tap happened. */
export const PLACES = ['sticky-bar', 'header', 'utility-bar', 'footer', 'page'] as const;
export type Place = (typeof PLACES)[number];

/** Which form was submitted (never what was in it). */
export const FORMS = ['book', 'video', 'international', 'register', 'contact', 'other'] as const;
export type FormName = (typeof FORMS)[number];

/** Vercel's custom event shape: `va('event', { name, data })`. Page URL and language come from the page view. */
export interface AnalyticsEvent {
  name: EventName;
  data: { place: Place; form?: FormName };
}

const PATH_RE = /^\/[a-z0-9\-/]{0,99}$/;

/** Reduce a pathname to something safe to count (no query, no hash, no unexpected characters). */
export function safePath(pathname: string): string {
  const p = pathname.split(/[?#]/)[0].toLowerCase();
  return PATH_RE.test(p) ? p : '/other/';
}

/**
 * For Vercel's `beforeSend`: the URL Vercel may record for a page view or event, or null to drop it.
 * Keeps the origin and a safe path only (query string and hash removed); drops excluded pages
 * (`/register/` and its Hindi version).
 */
export function safeUrl(url: string, excludePaths: readonly string[] = []): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const path = safePath(u.pathname);
  const bare = path.replace(/^\/hi(?=\/)/, '');
  if (excludePaths.some((p) => bare.startsWith(p))) return null;
  return `${u.origin}${path}`;
}

const has = <T extends readonly string[]>(list: T, v: unknown): v is T[number] => typeof v === 'string' && list.includes(v);
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Strict check used by the tests: null for anything not exactly matching the schema. */
export function parseEvent(input: unknown): AnalyticsEvent | null {
  if (!isObject(input) || !isObject(input.data)) return null;
  if (Object.keys(input).some((k) => k !== 'name' && k !== 'data')) return null;
  const d = input.data;
  if (Object.keys(d).some((k) => k !== 'place' && k !== 'form')) return null;
  if (!has(EVENT_NAMES, input.name) || !has(PLACES, d.place)) return null;
  if (input.name === 'form_submit') {
    if (!has(FORMS, d.form)) return null;
  } else if (d.form !== undefined) return null;
  return { name: input.name, data: { place: d.place, ...(d.form ? { form: d.form as FormName } : {}) } };
}
