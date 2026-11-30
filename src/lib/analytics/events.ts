/**
 * The ONLY analytics events the site may send, shared by the browser (client.ts) and the
 * Pages Function (handler.ts) so both sides enforce the same allowlist.
 *
 * Privacy rules (CLAUDE.md → Analytics & privacy, DPDP):
 * - No names, phone numbers, form contents, treatment choices, free text, query strings or ids.
 * - No cookies, no local storage, no fingerprinting, no per-visitor identifiers.
 * - A payload is 4–5 short enum-like fields; anything else is rejected, not trimmed.
 */

export const EVENT_NAMES = ['call_tap', 'emergency_call_tap', 'whatsapp_tap', 'directions_tap', 'form_submit'] as const;
export type EventName = (typeof EVENT_NAMES)[number];

/** Where on the page the tap happened. */
export const PLACES = ['sticky-bar', 'header', 'utility-bar', 'footer', 'page'] as const;
export type Place = (typeof PLACES)[number];

/** Which form was submitted (never what was in it). */
export const FORMS = ['book', 'video', 'international', 'register', 'contact', 'other'] as const;
export type FormName = (typeof FORMS)[number];

export const LANGS = ['en', 'hi'] as const;

export interface AnalyticsEvent {
  /** Event name. */
  e: EventName;
  /** Page path only: lowercase letters, digits, "-" and "/"; anything else becomes "/other/". */
  p: string;
  l: (typeof LANGS)[number];
  w: Place;
  /** Only for form_submit. */
  f?: FormName;
}

const PATH_RE = /^\/[a-z0-9\-/]{0,99}$/;

/** Reduce a pathname to something safe to count (no query, no hash, no unexpected characters). */
export function safePath(pathname: string): string {
  const p = pathname.split(/[?#]/)[0].toLowerCase();
  return PATH_RE.test(p) ? p : '/other/';
}

const has = <T extends readonly string[]>(list: T, v: unknown): v is T[number] => typeof v === 'string' && list.includes(v);

/** Strict parser used by the server: returns null for anything not exactly matching the schema. */
export function parseEvent(input: unknown): AnalyticsEvent | null {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const o = input as Record<string, unknown>;
  const allowed = new Set(['e', 'p', 'l', 'w', 'f']);
  if (Object.keys(o).some((k) => !allowed.has(k))) return null;
  if (!has(EVENT_NAMES, o.e) || !has(LANGS, o.l) || !has(PLACES, o.w)) return null;
  if (typeof o.p !== 'string' || !PATH_RE.test(o.p)) return null;
  if (o.e === 'form_submit') {
    if (!has(FORMS, o.f)) return null;
  } else if (o.f !== undefined) return null;
  return { e: o.e, p: o.p, l: o.l, w: o.w, ...(o.f ? { f: o.f as FormName } : {}) };
}
