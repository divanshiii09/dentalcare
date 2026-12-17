/**
 * PATCH /api/desk/appointments/<id>/  body AppointmentPatch → Appointment.
 * Only status, start, durationMin, dentistId, note, reminderSentAt, remindersOptIn and lang can change
 * (the database enforces the same list); null clears a field (remindersOptIn takes true or false only). Every status change is written to the audit by a database trigger.
 */
import type { APIRoute } from 'astro';
import {
  APPOINTMENT_COLUMNS,
  dbError,
  deskError,
  isUuid,
  json,
  methodNotAllowed,
  parseAppointmentPatch,
  readJson,
  rowToAppointment,
  withStaff,
  type AppointmentRow,
} from '../../../../lib/desk/server/index.ts';

export const prerender = false;

export const PATCH: APIRoute = ({ request, params }) =>
  withStaff(request, async ({ db }) => {
    if (!isUuid(params.id)) return deskError(404, 'Appointment not found');
    const body = await readJson(request);
    if (!body.ok) return body.response;
    const parsed = parseAppointmentPatch(body.body);
    if (!parsed.ok) return deskError(400, parsed.error);
    const { data, error } = await db
      .from('appointments')
      .update(parsed.value)
      .eq('id', params.id)
      .select(APPOINTMENT_COLUMNS)
      .maybeSingle<AppointmentRow>();
    if (error) return dbError(error);
    if (!data) return deskError(404, 'Appointment not found');
    return json(200, rowToAppointment(data));
  });

export const ALL: APIRoute = () => methodNotAllowed('PATCH');
