/**
 * Appointment desk (V4) — input validation for /api/desk/*. Pure TypeScript; its only runtime import is
 * the records contract's fixed lists, so `node --test` can load it directly (src/lib/desk/server/__tests__/).
 *
 * Rules: phone → E.164 (+91 by default; spaces, hyphens, brackets and dots allowed), fixed lists for
 * status / source / concern / preferred time, ISO 8601 start times (no offset = clinic time, +05:30),
 * note ≤ 80 characters, never medical details (the desk has no free-text symptom field at all).
 */
import type { AppointmentPatch, AppointmentSource, AppointmentStatus, NewAppointment } from '../types';
import type { Concern } from '../../booking';
import { medicalAlerts, treatmentIds, type CourseStatus, type MedicalAlert, type TreatmentId } from '../records.ts';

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

export function isUuid(s: unknown): s is string {
  return typeof s === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
}

function uuidOrNull(label: string, v: unknown): Result<string | null> {
  if (v === null || v === undefined || v === '') return ok(null);
  return isUuid(v) ? ok(v.toLowerCase()) : fail(`${label} is not valid`);
}

export const SITTINGS_MAX = 12;

function sittingNo(v: unknown): Result<number | null> {
  if (v === null || v === undefined) return ok(null);
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= SITTINGS_MAX
    ? ok(v)
    : fail(`Sitting number must be a whole number from 1 to ${SITTINGS_MAX}`);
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
  patient_id: string | null;
  course_id: string | null;
  sitting_no: number | null;
}

const newKeys = [
  'source', 'name', 'phone', 'concern', 'remindersOptIn', 'start', 'durationMin', 'dentistId', 'note', 'preferredDay', 'preferredTime', 'lang',
  // RecordLink (src/lib/desk/records.ts)
  'patientId', 'courseId', 'sittingNo',
] as const;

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
  const link = body as { patientId?: unknown; courseId?: unknown; sittingNo?: unknown };
  const pi = uuidOrNull('Patient', link.patientId);
  const ci = uuidOrNull('Treatment course', link.courseId);
  const sn = sittingNo(link.sittingNo);
  const ro = b.remindersOptIn === undefined || typeof b.remindersOptIn === 'boolean' ? ok(b.remindersOptIn === true) : fail<boolean>('remindersOptIn must be true or false');
  for (const r of [src, nm, ph, cn, st, du, de, nt, pd, pt, ro, lg, pi, ci, sn]) if (!r.ok) return fail(r.error);
  const v = <T>(r: Result<T>) => (r as { ok: true; value: T }).value;
  if (v(ci) && !v(pi)) return fail('Link the patient before the treatment course');
  if (v(sn) !== null && !v(ci)) return fail('A sitting number needs a treatment course');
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
    patient_id: v(pi),
    course_id: v(ci),
    sitting_no: v(sn),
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
  reminders_stopped_at: string | null;
  lang: Lang | null;
  patient_id: string | null;
  course_id: string | null;
  sitting_no: number | null;
}>;

const patchKeys = [
  'status', 'start', 'durationMin', 'dentistId', 'note', 'reminderSentAt', 'remindersOptIn', 'remindersStoppedAt', 'lang', 'patientId', 'courseId', 'sittingNo',
] as const;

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
  if ('remindersStoppedAt' in b) {
    // A time = the patient said STOP; null = Undo / reminders back on.
    const r = dateTime('remindersStoppedAt', b.remindersStoppedAt);
    if (!r.ok) return fail(r.error);
    row.reminders_stopped_at = r.value;
  }
  if ('lang' in b) {
    const r = oneOf(langs, 'Language', b.lang, true);
    if (!r.ok) return fail(r.error);
    row.lang = r.value;
  }
  // RecordLink. The database checks that the course belongs to the patient and that a sitting has a course.
  const link = body as { patientId?: unknown; courseId?: unknown; sittingNo?: unknown };
  if ('patientId' in link) {
    const r = uuidOrNull('Patient', link.patientId);
    if (!r.ok) return fail(r.error);
    row.patient_id = r.value;
  }
  if ('courseId' in link) {
    const r = uuidOrNull('Treatment course', link.courseId);
    if (!r.ok) return fail(r.error);
    row.course_id = r.value;
  }
  if ('sittingNo' in link) {
    const r = sittingNo(link.sittingNo);
    if (!r.ok) return fail(r.error);
    row.sitting_no = r.value;
  }
  if (Object.keys(row).length === 0) return fail('Nothing to change');
  if (row.status === 'confirmed' && 'start' in row && !row.start) return fail('A confirmed appointment needs a start time');
  if (row.course_id && 'patient_id' in row && !row.patient_id) return fail('Link the patient before the treatment course');
  if (row.sitting_no && 'course_id' in row && !row.course_id) return fail('A sitting number needs a treatment course');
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

// ---------- patient records (src/lib/desk/records.ts) ----------------------------------------

export const sexes = ['female', 'male', 'other'] as const;
export const courseStatuses: readonly CourseStatus[] = ['planned', 'in_progress', 'completed', 'stopped'];
export const AREA_MAX = 40;

function birthYear(v: unknown, now: Date): Result<number | null> {
  if (v === null || v === undefined || v === '') return ok(null);
  const max = Number(istToday(now).slice(0, 4));
  return typeof v === 'number' && Number.isInteger(v) && v >= 1900 && v <= max ? ok(v) : fail(`Birth year must be from 1900 to ${max}`);
}

function alerts(v: unknown): Result<MedicalAlert[]> {
  if (v === undefined) return ok([]);
  if (!Array.isArray(v)) return fail('alerts must be a list');
  const bad = v.filter((a) => !(medicalAlerts as readonly unknown[]).includes(a));
  if (bad.length) return fail(`Unknown alert: ${bad.map(String).join(', ')}`);
  // Fixed-list order, no duplicates.
  return ok(medicalAlerts.filter((a) => v.includes(a)));
}

function bool(label: string, v: unknown, fallback: boolean): Result<boolean> {
  if (v === undefined) return ok(fallback);
  return typeof v === 'boolean' ? ok(v) : fail(`${label} must be true or false`);
}

function area(v: unknown): Result<string | null> {
  if (v === null || v === undefined) return ok(null);
  if (typeof v !== 'string') return fail('Area is not valid');
  const s = cleanText(v);
  if (s.length > AREA_MAX) return fail(`Area must be at most ${AREA_MAX} characters`);
  return ok(s || null);
}

function sittingsPlanned(v: unknown): Result<number> {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= SITTINGS_MAX
    ? ok(v)
    : fail(`Sittings must be a whole number from 1 to ${SITTINGS_MAX}`);
}

export interface PatientRowInput {
  name: string;
  phone: string;
  birth_year: number | null;
  sex: (typeof sexes)[number] | null;
  lang: Lang | null;
  alerts: MedicalAlert[];
  note: string | null;
  reminders_opt_in: boolean;
  /** Only when the body has remindersStoppedAt; otherwise the database gives the number's STOP. */
  reminders_stopped_at?: string | null;
}

const patientKeys = ['name', 'phone', 'birthYear', 'sex', 'lang', 'alerts', 'note', 'remindersOptIn', 'remindersStoppedAt'] as const;

/** POST /api/desk/records/ body (NewPatient). consentAt = now: the patient agreed to the clinic keeping a record. */
export function parseNewPatient(body: unknown, now = new Date()): Result<PatientRowInput & { consent_at: string }> {
  if (!isRecord(body)) return fail('Body must be a JSON object');
  const unknown = unknownKeys(body, patientKeys);
  if (unknown) return fail(unknown);
  const parts = [
    name(body.name),
    phone(body.phone),
    birthYear(body.birthYear, now),
    oneOf(sexes, 'Sex', body.sex, true),
    oneOf(langs, 'Language', body.lang, true),
    alerts(body.alerts),
    note(body.note),
    bool('remindersOptIn', body.remindersOptIn, false),
  ] as const;
  for (const r of parts) if (!r.ok) return fail(r.error);
  const [nm, ph, by, sx, lg, al, nt, ro] = parts.map((r) => (r as { ok: true; value: unknown }).value);
  const stop = dateTime('remindersStoppedAt', body.remindersStoppedAt);
  if (!stop.ok) return fail(stop.error);
  return ok({
    name: nm as string,
    phone: ph as string,
    birth_year: by as number | null,
    sex: sx as PatientRowInput['sex'],
    lang: lg as Lang | null,
    alerts: al as MedicalAlert[],
    note: nt as string | null,
    reminders_opt_in: ro as boolean,
    ...('remindersStoppedAt' in body ? { reminders_stopped_at: stop.value } : {}),
    consent_at: now.toISOString(),
  });
}

/** PATCH /api/desk/records/<id>/ body (PatientPatch). Only the keys present change; null clears optional fields. */
export function parsePatientPatch(body: unknown, now = new Date()): Result<Partial<PatientRowInput>> {
  if (!isRecord(body)) return fail('Body must be a JSON object');
  const unknown = unknownKeys(body, patientKeys);
  if (unknown) return fail(unknown);
  const row: Partial<PatientRowInput> = {};
  const take = <T>(key: string, r: Result<T>, set: (v: T) => void): string | null => {
    if (!(key in body)) return null;
    if (!r.ok) return r.error;
    set(r.value);
    return null;
  };
  const errors = [
    take('name', name(body.name), (v) => (row.name = v)),
    take('phone', phone(body.phone), (v) => (row.phone = v)),
    take('birthYear', birthYear(body.birthYear, now), (v) => (row.birth_year = v)),
    take('sex', oneOf(sexes, 'Sex', body.sex, true), (v) => (row.sex = v)),
    take('lang', oneOf(langs, 'Language', body.lang, true), (v) => (row.lang = v)),
    take('alerts', body.alerts === null ? fail<MedicalAlert[]>('alerts must be a list') : alerts(body.alerts), (v) => (row.alerts = v)),
    take('note', note(body.note), (v) => (row.note = v)),
    take('remindersOptIn', bool('remindersOptIn', body.remindersOptIn ?? null, false), (v) => (row.reminders_opt_in = v)),
    take('remindersStoppedAt', dateTime('remindersStoppedAt', body.remindersStoppedAt), (v) => (row.reminders_stopped_at = v)),
  ].filter(Boolean);
  if (errors.length) return fail(errors[0] as string);
  if (Object.keys(row).length === 0) return fail('Nothing to change');
  return ok(row);
}

export interface CourseRowInput {
  treatment: TreatmentId;
  area: string | null;
  sittings_planned: number;
  dentist_id: string | null;
}

const newCourseKeys = ['treatment', 'sittingsPlanned', 'area', 'dentistId'] as const;

/** POST /api/desk/records/<id>/courses/ body (NewCourse). */
export function parseNewCourse(body: unknown): Result<CourseRowInput> {
  if (!isRecord(body)) return fail('Body must be a JSON object');
  const unknown = unknownKeys(body, newCourseKeys);
  if (unknown) return fail(unknown);
  const tr = oneOf(treatmentIds, 'Treatment', body.treatment, false);
  const sp = sittingsPlanned(body.sittingsPlanned);
  const ar = area(body.area);
  const de = dentistId(body.dentistId);
  for (const r of [tr, sp, ar, de]) if (!r.ok) return fail(r.error);
  const v = <T>(r: Result<T>) => (r as { ok: true; value: T }).value;
  return ok({ treatment: v(tr) as TreatmentId, sittings_planned: v(sp), area: v(ar), dentist_id: v(de) });
}

const coursePatchKeys = ['area', 'sittingsPlanned', 'status', 'dentistId'] as const;

/** PATCH /api/desk/courses/<id>/ body (CoursePatch). sittingsDone is the server's alone. */
export function parseCoursePatch(body: unknown): Result<Partial<CourseRowInput & { status: CourseStatus }>> {
  if (!isRecord(body)) return fail('Body must be a JSON object');
  const unknown = unknownKeys(body, coursePatchKeys);
  if (unknown) return fail(unknown);
  const row: Partial<CourseRowInput & { status: CourseStatus }> = {};
  if ('area' in body) {
    const r = area(body.area);
    if (!r.ok) return fail(r.error);
    row.area = r.value;
  }
  if ('sittingsPlanned' in body) {
    const r = sittingsPlanned(body.sittingsPlanned);
    if (!r.ok) return fail(r.error);
    row.sittings_planned = r.value;
  }
  if ('status' in body) {
    const r = oneOf(courseStatuses, 'Course status', body.status, false);
    if (!r.ok) return fail(r.error);
    row.status = r.value as CourseStatus;
  }
  if ('dentistId' in body) {
    const r = dentistId(body.dentistId);
    if (!r.ok) return fail(r.error);
    row.dentist_id = r.value;
  }
  if (Object.keys(row).length === 0) return fail('Nothing to change');
  return ok(row);
}
