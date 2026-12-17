/**
 * Appointment desk (V4) — shared plumbing for /api/desk/*: JSON replies, the "is this a signed-in staff
 * member?" guard and database-error mapping.
 *
 *   503  desk not configured (no PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_ANON_KEY) → the UI uses demo mode
 *   401  no token, or an invalid / expired one
 *   403  a valid user without a staff row
 *   502  the database could not be reached
 *
 * Never logs names, phone numbers, concerns or notes: only error codes. (Postgres puts the failing row,
 * with the patient's name and phone, in error details, so those are never logged or returned.)
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { DeskError, Staff } from '../types';
import { deskConfigured, readDeskEnv } from './env.ts';
import { rowToStaff, STAFF_COLUMNS, type StaffRow } from './mapping.ts';
import { staffClient } from './supabase.ts';

const MAX_BODY = 8 * 1024;

const headers = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'x-robots-tag': 'noindex, nofollow',
} as const;

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers });
}

export function deskError(status: number, error: string): Response {
  return json(status, { error } satisfies DeskError);
}

export function methodNotAllowed(allow: string): Response {
  return new Response(JSON.stringify({ error: 'Method not allowed' } satisfies DeskError), {
    status: 405,
    headers: { ...headers, allow },
  });
}

export interface StaffContext {
  db: SupabaseClient;
  staff: Staff;
}

function bearer(request: Request): string | null {
  const m = /^Bearer\s+(\S+)$/i.exec(request.headers.get('authorization') ?? '');
  return m ? m[1] : null;
}

/** Runs `handler` for a signed-in staff member, or answers 503 / 401 / 403 / 502. */
export async function withStaff(request: Request, handler: (ctx: StaffContext) => Promise<Response>): Promise<Response> {
  const env = readDeskEnv();
  if (!deskConfigured(env)) return deskError(503, 'The appointment desk is not connected to a database yet');
  const token = bearer(request);
  if (!token) return deskError(401, 'Please sign in');
  try {
    const db = await staffClient(env, token);
    // Both in parallel: the token check with Supabase Auth, and the staff row (RLS shows only your own).
    const [user, staffRow] = await Promise.all([
      db.auth.getUser(token),
      db.from('staff').select(STAFF_COLUMNS).limit(1).maybeSingle<StaffRow>(),
    ]);
    if (user.error || !user.data.user) {
      const status = user.error?.status ?? 401;
      if (status === 0 || status >= 500) {
        console.error('desk: auth check failed', status);
        return deskError(502, 'Could not reach the database. Try again.');
      }
      return deskError(401, 'Your sign-in has expired. Please sign in again.');
    }
    if (staffRow.error) return dbError(staffRow.error);
    if (!staffRow.data || staffRow.data.id !== user.data.user.id) {
      return deskError(403, 'This account is not on the clinic staff list');
    }
    return await handler({ db, staff: rowToStaff(staffRow.data) });
  } catch (err) {
    console.error('desk: request failed', err instanceof Error ? err.name : 'unknown');
    return deskError(502, 'Could not reach the database. Try again.');
  }
}

/** Reads a small JSON body, or returns a 400 / 413 reply. */
export async function readJson(request: Request): Promise<{ ok: true; body: unknown } | { ok: false; response: Response }> {
  const length = Number(request.headers.get('content-length') ?? '0');
  if (length > MAX_BODY) return { ok: false, response: deskError(413, 'Request is too large') };
  // Any content-type is read as JSON: calls carry a Bearer token (no cookies), so there is no CSRF risk.
  let text: string;
  try {
    text = await request.text();
  } catch {
    return { ok: false, response: deskError(400, 'Could not read the request') };
  }
  if (text.length > MAX_BODY) return { ok: false, response: deskError(413, 'Request is too large') };
  try {
    return { ok: true, body: JSON.parse(text) };
  } catch {
    return { ok: false, response: deskError(400, 'Body is not valid JSON') };
  }
}

interface PgError {
  code?: string;
  message?: string;
}

/** Our constraint names (never patient data) → what to tell the desk. */
const constraintMessages: [string, number, string][] = [
  ['appointments_confirmed_has_start', 400, 'A confirmed appointment needs a start time'],
  ['appointments_course_needs_patient', 400, 'Link the patient before the treatment course'],
  ['appointments_sitting_needs_course', 400, 'A sitting number needs a treatment course'],
  ['appointments_course_patient_fkey', 400, 'That treatment course belongs to another patient (or does not exist)'],
  ['appointments_patient_id_fkey', 400, 'Patient not found'],
  ['treatment_courses_patient_id_fkey', 404, 'Patient not found'],
];

/** A PostgREST / Postgres error → a reply. Logs the code only. `notFound`: the 404 message for this route. */
export function dbError(error: PgError, notFound = 'Appointment not found'): Response {
  const code = error.code ?? '';
  // Constraint names are ours (not patient data), so reading the message for them is safe.
  const known = constraintMessages.find(([name]) => (error.message ?? '').includes(name));
  if (known && (code === '23514' || code === '23503')) return deskError(known[1], known[2]);
  switch (code) {
    case 'PGRST116':
      return deskError(404, notFound);
    case 'PGRST301':
    case 'PGRST302':
    case 'PGRST303':
      return deskError(401, 'Your sign-in has expired. Please sign in again.');
    case '42501':
      return deskError(403, 'This account is not on the clinic staff list');
    case '23P01':
      // appointments_no_double_booking (0003): another confirmed visit holds this time.
      return deskError(409, 'That time was just taken. Pick another time.');
    case '23514':
      return deskError(400, 'One of the values is not allowed');
    case '23503':
      return deskError(400, 'A linked record was not found');
    case '22P02':
    case '22007':
    case '22008':
      return deskError(400, 'One of the values is not valid');
    default:
      console.error('desk: database error', code || 'unknown');
      return deskError(502, 'Database error. Try again.');
  }
}

/** UUID check before asking the database (a bad id is a 404, not a database error). */
export { isUuid } from './validate.ts';
