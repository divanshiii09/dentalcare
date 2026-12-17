/**
 * Appointment desk (V4) — input validation for /api/desk/*. Pure TypeScript with no runtime imports
 * (only types), so `node --test` can load it directly (src/lib/desk/server/__tests__/).
 *
 * Rules: phone → E.164 (+91 by default; spaces, hyphens, brackets and dots allowed), fixed lists for
 * status / source / concern / preferred time, ISO 8601 start times (no offset = clinic time, +05:30),
 * note ≤ 80 characters, never medical details (the desk has no free-text symptom field at all).
 */
import type { AppointmentPatch, AppointmentSource, AppointmentStatus, NewAppointment } from '../types';
import type { Concern } from '../../booking';

export const statuses: readonly AppointmentStatus[] = ['requested', 'confirmed', 'arrived', 'done', 'no_show', 'cancelled'];
export const sources: readonly AppointmentSource[] = ['website', 'phone', 'whatsapp', 'walk_in'];
/** Mirrors concernKeys in src/lib/booking.ts (kept local so this file has no runtime imports; a test checks they match). */
export const concerns: readonly Concern[] = [
  'tooth-pain',
  'check-up',
  'broken-tooth',
  'missing-teeth',
  'braces',
  'gums',
  'child',
  'root-canal',
  'other',
  'not-sure',
];
export const preferredTimes = ['any', 'morning', 'afternoon', 'evening'] as const;
export const langs = ['en', 'hi'] as const;
export type Lang = (typeof langs)[number];

export const NAME_MIN = 2;
export const NAME_MAX = 80;
export const NOTE_MAX = 80;
export const DURATION_MIN = 5;
export const DURATION_MAX = 480;
export const DEFAULT_DURATION = 30;
/** Clinic time zone offset (Asia/Kolkata has no daylight saving). */
export const IST_OFFSET = '+05:30';
const IST_MS = 330 * 60 * 1000;

export type Result<T> = { ok: true; value: T } | { ok: false; error: string };
const ok = <T>(value: T): Result<T> => ({ ok: true, value });
const fail = <T>(error: string): Result<T> => ({ ok: false, error });

/** Control characters out, whitespace collapsed, trimmed. */
export function cleanText(input: string): string {
  // eslint-disable-next-line no-control-regex
  return input.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Any phone number a patient or staff member might type → E.164, or null.
 *   "98765 43210", "098765-43210", "+91 98765 43210", "0091 9876543210", "(0191) 245-6789" → "+91…"
 *   "+971 50 123 4567", "00971501234567" → "+971501234567"
 * Indian numbers (no "+", or "+91") must have exactly 10 digits after the country code.
 */
export function normalizePhone(input: string): string | null {
  let d = input.trim().replace(/[\s\-().]/g, '');
  if (d.startsWith('00')) d = `+${d.slice(2)}`;
  if (d.startsWith('+')) {
    if (!/^\+[1-9]\d{7,14}$/.test(d)) return null;
    if (d.startsWith('+91') && !/^\+91[1-9]\d{9}$/.test(d)) return null;
    return d;
  }
  if (!/^\d+$/.test(d)) return null;
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  else if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return /^[1-9]\d{9}$/.test(d) ? `+91${d}` : null;
}

/** YYYY-MM-DD that is a real calendar date. */
export function isIsoDate(s: string): boolean {
  if (!/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

/**
 * ISO 8601 date-time → a UTC ISO string for the database, or null.
 * "2026-12-18T10:30+05:30", "2026-12-18T05:00:00Z", "2026-12-18T10:30" (no offset = clinic time).
 */
export function parseIsoDateTime(input: string): string | null {
  const m = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(\.\d{1,6})?)?(Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)?$/.exec(input.trim());
  if (!m || !isIsoDate(m[1])) return null;
  const [, date, hh, mm, ss = '00', frac = '', zone = IST_OFFSET] = m;
  const t = Date.parse(`${date}T${hh}:${mm}:${ss}${frac.slice(0, 4)}${zone}`);
  return Number.isNaN(t) ? null : new Date(t).toISOString();
}

/** Clinic date (YYYY-MM-DD) → the UTC instant of its midnight in IST. */
export function istMidnightUtc(date: string): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) - IST_MS).toISOString();
}

/** Clinic "today" (YYYY-MM-DD). */
export function istToday(now = new Date()): string {
  return new Date(now.getTime() + IST_MS).toISOString().slice(0, 10);
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Any timestamp the database returns → ISO 8601 in clinic time, "2026-12-18T10:30:00+05:30". */
export function toIstIso(value: string): string {
  const t = Date.parse(value);
  if (Number.isNaN(t)) return value;
  return `${new Date(t + IST_MS).toISOString().slice(0, 19)}${IST_OFFSET}`;
}

// ---------- field validators -----------------------------------------------------------------

function name(v: unknown): Result<string> {
  if (typeof v !== 'string') return fail('Name is required');
  const s = cleanText(v);
  if (s.length < NAME_MIN) return fail('Name is required');
  if (s.length > NAME_MAX) return fail(`Name must be at most ${NAME_MAX} characters`);
  return ok(s);
}

function phone(v: unknown): Result<string> {
  if (typeof v !== 'string' || !v.trim()) return fail('Phone number is required');
  const p = normalizePhone(v);
  return p ? ok(p) : fail('Phone number is not valid');
}

function oneOf<T extends string>(list: readonly T[], label: string, v: unknown, nullable: boolean): Result<T | null> {
  if ((v === null || v === undefined || v === '') && nullable) return ok(null);
  return typeof v === 'string' && (list as readonly string[]).includes(v) ? ok(v as T) : fail(`${label} is not valid`);
}

function note(v: unknown): Result<string | null> {
  if (v === null || v === undefined) return ok(null);
  if (typeof v !== 'string') return fail('Note is not valid');
  const s = cleanText(v);
  if (s.length > NOTE_MAX) return fail(`Note must be at most ${NOTE_MAX} characters`);
  return ok(s || null);
}

function dateTime(label: string, v: unknown): Result<string | null> {
  if (v === null || v === undefined || v === '') return ok(null);
  const t = typeof v === 'string' ? parseIsoDateTime(v) : null;
  return t ? ok(t) : fail(`${label} must be an ISO 8601 date and time`);
}

function duration(v: unknown): Result<number> {
  if (v === undefined || v === null) return ok(DEFAULT_DURATION);
  return typeof v === 'number' && Number.isInteger(v) && v >= DURATION_MIN && v <= DURATION_MAX
    ? ok(v)
    : fail(`Duration must be a whole number of minutes from ${DURATION_MIN} to ${DURATION_MAX}`);
}

function dentistId(v: unknown): Result<string | null> {
  if (v === null || v === undefined || v === '' || v === 'any') return ok(null);
  return typeof v === 'string' && /^[a-z0-9-]{1,60}$/.test(v) ? ok(v) : fail('Dentist is not valid');
}

function preferredDay(v: unknown): Result<string | null> {
  if (v === null || v === undefined || v === '') return ok(null);
  return typeof v === 'string' && (v === 'earliest' || isIsoDate(v)) ? ok(v) : fail('Preferred day must be "earliest" or YYYY-MM-DD');
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function unknownKeys(body: Record<string, unknown>, allowed: readonly string[]): string | null {
  const extra = Object.keys(body).filter((k) => !allowed.includes(k));
  return extra.length ? `Unknown field${extra.length > 1 ? 's' : ''}: ${extra.join(', ')}` : null;
}

// ---------- request bodies -------------------------------------------------------------------

/** Database row for a new staff-entered booking (snake_case). */
export interface NewAppointmentRow {
  status: AppointmentStatus;
  source: AppointmentSource;
  name: string;
  phone: string;
  concern: Concern | null;
  preferred_day: string | null;
  preferred_time: string | null;
  start: string | null;
  duration_min: number;
  dentist_id: string | null;
  reminders_opt_in: boolean;
  consent_at: string;
  note: string | null;
  lang: Lang | null;
}

const newKeys = ['source', 'name', 'phone', 'concern', 'remindersOptIn', 'start', 'durationMin', 'dentistId', 'note', 'preferredDay', 'preferredTime', 'lang'] as const;

/**
 * POST /api/desk/appointments/ body (NewAppointment) → row. Status is "confirmed" when a start time is
 * given, otherwise "requested". consentAt = now: staff record the patient's verbal consent.
 */
export function parseNewAppointment(body: unknown, now = new Date()): Result<NewAppointmentRow> {
  if (!isRecord(body)) return fail('Body must be a JSON object');
  const unknown = unknownKeys(body, newKeys);
  if (unknown) return fail(unknown);
  const b = body as Partial<Record<keyof NewAppointment, unknown>>;
  const src = oneOf(sources, 'Source', b.source, false);
  const nm = name(b.name);
  const ph = phone(b.phone);
  const cn = oneOf(concerns, 'Concern', b.concern, true);
  const st = dateTime('Start', b.start);
  const du = duration(b.durationMin);
  const de = dentistId(b.dentistId);
  const nt = note(b.note);
  const pd = preferredDay(b.preferredDay);
  const pt = oneOf(preferredTimes, 'Preferred time', b.preferredTime, true);
  const lg = oneOf(langs, 'Language', b.lang, true);
  const ro = b.remindersOptIn === undefined || typeof b.remindersOptIn === 'boolean' ? ok(b.remindersOptIn === true) : fail<boolean>('remindersOptIn must be true or false');
  for (const r of [src, nm, ph, cn, st, du, de, nt, pd, pt, ro, lg]) if (!r.ok) return fail(r.error);
  const v = <T>(r: Result<T>) => (r as { ok: true; value: T }).value;
  return ok({
    status: v(st) ? 'confirmed' : 'requested',
    source: v(src) as AppointmentSource,
    name: v(nm),
    phone: v(ph),
    concern: v(cn),
    preferred_day: v(pd),
    preferred_time: v(pt),
    start: v(st),
    duration_min: v(du),
    dentist_id: v(de),
    reminders_opt_in: v(ro),
    consent_at: now.toISOString(),
    note: v(nt),
    lang: v(lg),
  });
}

export type PatchRow = Partial<{
  status: AppointmentStatus;
  start: string | null;
  duration_min: number;
  dentist_id: string | null;
  note: string | null;
  reminder_sent_at: string | null;
  reminders_opt_in: boolean;
  lang: Lang | null;
}>;

const patchKeys = ['status', 'start', 'durationMin', 'dentistId', 'note', 'reminderSentAt', 'remindersOptIn', 'lang'] as const;

/** PATCH body (AppointmentPatch) → row update. Only the keys present are changed; null clears a field (not remindersOptIn). */
export function parseAppointmentPatch(body: unknown): Result<PatchRow> {
  if (!isRecord(body)) return fail('Body must be a JSON object');
  const unknown = unknownKeys(body, patchKeys);
  if (unknown) return fail(unknown);
  const b = body as Partial<Record<keyof AppointmentPatch, unknown>>;
  const row: PatchRow = {};
  if ('status' in b) {
    const r = oneOf(statuses, 'Status', b.status, false);
    if (!r.ok) return fail(r.error);
    row.status = r.value as AppointmentStatus;
  }
  if ('start' in b) {
    const r = dateTime('Start', b.start);
    if (!r.ok) return fail(r.error);
    row.start = r.value;
  }
  if ('durationMin' in b) {
    if (b.durationMin === null) return fail('Duration cannot be empty');
    const r = duration(b.durationMin);
    if (!r.ok) return fail(r.error);
    row.duration_min = r.value;
  }
  if ('dentistId' in b) {
    const r = dentistId(b.dentistId);
    if (!r.ok) return fail(r.error);
    row.dentist_id = r.value;
  }
  if ('note' in b) {
    const r = note(b.note);
    if (!r.ok) return fail(r.error);
    row.note = r.value;
  }
  if ('reminderSentAt' in b) {
    const r = dateTime('reminderSentAt', b.reminderSentAt);
    if (!r.ok) return fail(r.error);
    row.reminder_sent_at = r.value;
  }
  if ('remindersOptIn' in b) {
    // true / false only: null would hide whether the patient agreed.
    if (typeof b.remindersOptIn !== 'boolean') return fail('remindersOptIn must be true or false');
    row.reminders_opt_in = b.remindersOptIn;
  }
  if ('lang' in b) {
    const r = oneOf(langs, 'Language', b.lang, true);
    if (!r.ok) return fail(r.error);
    row.lang = r.value;
  }
  if (Object.keys(row).length === 0) return fail('Nothing to change');
  if (row.status === 'confirmed' && 'start' in row && !row.start) return fail('A confirmed appointment needs a start time');
  return ok(row);
}

/** GET /api/desk/appointments/ query → the UTC range [fromUtc, toUtc) and the status filter (null = all). */
export interface ListQuery {
  from: string;
  to: string;
  fromUtc: string;
  toUtc: string;
  statuses: AppointmentStatus[] | null;
  /** Requested rows with no start are included (whatever their date) when the filter includes "requested". */
  includeUnscheduled: boolean;
}

export const MAX_RANGE_DAYS = 92;

export function parseListQuery(params: URLSearchParams, now = new Date()): Result<ListQuery> {
  const fromRaw = params.get('from') || '';
  const toRaw = params.get('to') || '';
  const from = fromRaw || istToday(now);
  const to = toRaw || from;
  if (!isIsoDate(from)) return fail('from must be YYYY-MM-DD');
  if (!isIsoDate(to)) return fail('to must be YYYY-MM-DD');
  const days = (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000;
  if (days < 0) return fail('to must not be before from');
  if (days >= MAX_RANGE_DAYS) return fail(`The range must be under ${MAX_RANGE_DAYS} days`);
  const statusRaw = (params.get('status') ?? '').trim();
  let list: AppointmentStatus[] | null = null;
  if (statusRaw) {
    const parts = [...new Set(statusRaw.split(',').map((s) => s.trim()).filter(Boolean))];
    const bad = parts.filter((s) => !(statuses as readonly string[]).includes(s));
    if (bad.length) return fail(`Unknown status: ${bad.join(', ')}`);
    list = parts as AppointmentStatus[];
  }
  return ok({
    from,
    to,
    fromUtc: istMidnightUtc(from),
    toUtc: istMidnightUtc(addDays(to, 1)),
    statuses: list,
    includeUnscheduled: list === null || list.includes('requested'),
  });
}

/** GET /api/desk/patients/?q= → a phone-digits search or a name search. */
export type PatientQuery = { kind: 'phone'; digits: string } | { kind: 'name'; text: string };

export function parsePatientQuery(q: string | null): Result<PatientQuery> {
  const s = cleanText(q ?? '');
  if (!s) return fail('Type a phone number or a name');
  if (/^[+\d\s\-().]+$/.test(s)) {
    let digits = s.replace(/\D/g, '');
    if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
    if (digits.length < 3) return fail('Type at least 3 digits');
    return ok({ kind: 'phone', digits: digits.slice(0, 15) });
  }
  // Characters that are wildcards or syntax in the database query are dropped; names don't use them.
  const text = s.replace(/[%_*\\,()"':;]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  if (text.length < 2) return fail('Type at least 2 letters');
  return ok({ kind: 'name', text });
}
