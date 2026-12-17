/**
 * GET /api/desk/patients/?q=<phone digits or name> → Appointment[] (newest first, max 50).
 * Digits (3 or more; spaces, "+", hyphens allowed) search the phone number; anything else searches the name.
 */
import type { APIRoute } from 'astro';
import {
  APPOINTMENT_COLUMNS,
  dbError,
  deskError,
  json,
  methodNotAllowed,
  parsePatientQuery,
  rowToAppointment,
  withStaff,
  type AppointmentRow,
} from '../../../lib/desk/server/index.ts';

export const prerender = false;

const MAX_RESULTS = 50;

export const GET: APIRoute = ({ request }) =>
  withStaff(request, async ({ db }) => {
    const q = parsePatientQuery(new URL(request.url).searchParams.get('q'));
    if (!q.ok) return deskError(400, q.error);
    const base = db.from('appointments').select(APPOINTMENT_COLUMNS);
    const filtered = q.value.kind === 'phone' ? base.like('phone', `%${q.value.digits}%`) : base.ilike('name', `%${q.value.text}%`);
    const { data, error } = await filtered.order('created_at', { ascending: false }).limit(MAX_RESULTS).returns<AppointmentRow[]>();
    if (error) return dbError(error);
    return json(200, (data ?? []).map(rowToAppointment));
  });

export const ALL: APIRoute = () => methodNotAllowed('GET');
