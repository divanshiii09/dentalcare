/**
 * /api/desk/appointments/  (each Appointment also carries RecordLink: patientId, courseId, sittingNo)
 *   GET  ?from=YYYY-MM-DD&to=YYYY-MM-DD&status=requested,confirmed → Appointment[]
 *        Days are clinic days (IST). from defaults to today, to defaults to from (range < 92 days).
 *        Rows whose start falls in the range, sorted by start. When the status filter includes
 *        "requested" (or there is no filter), requested rows with no start are added first, oldest first,
 *        whatever their date.
 *   POST body NewAppointment → Appointment (201). Status "confirmed" when start is given, else "requested";
 *        consentAt = now (staff record the patient's verbal consent).
 */
import type { APIRoute } from 'astro';
import {
  APPOINTMENT_COLUMNS,
  dbError,
  deskError,
  json,
  methodNotAllowed,
  parseListQuery,
  parseNewAppointment,
  readJson,
  rowToAppointment,
  withStaff,
  type AppointmentRow,
} from '../../../../lib/desk/server/index.ts';

export const prerender = false;

const MAX_ROWS = 1000;

export const GET: APIRoute = ({ request }) =>
  withStaff(request, async ({ db }) => {
    const parsed = parseListQuery(new URL(request.url).searchParams);
    if (!parsed.ok) return deskError(400, parsed.error);
    const q = parsed.value;

    let inRange = db.from('appointments').select(APPOINTMENT_COLUMNS).gte('start', q.fromUtc).lt('start', q.toUtc);
    if (q.statuses) inRange = inRange.in('status', q.statuses);
    const scheduled = inRange.order('start', { ascending: true }).order('created_at', { ascending: true }).limit(MAX_ROWS).returns<AppointmentRow[]>();
    const unscheduled = q.includeUnscheduled
      ? db
          .from('appointments')
          .select(APPOINTMENT_COLUMNS)
          .eq('status', 'requested')
          .is('start', null)
          .order('created_at', { ascending: true })
          .limit(MAX_ROWS)
          .returns<AppointmentRow[]>()
      : null;

    const [a, b] = await Promise.all([scheduled, unscheduled]);
    if (a.error) return dbError(a.error);
    if (b?.error) return dbError(b.error);
    return json(200, [...(b?.data ?? []), ...(a.data ?? [])].map(rowToAppointment));
  });

export const POST: APIRoute = ({ request }) =>
  withStaff(request, async ({ db }) => {
    const body = await readJson(request);
    if (!body.ok) return body.response;
    const parsed = parseNewAppointment(body.body);
    if (!parsed.ok) return deskError(400, parsed.error);
    const { data, error } = await db.from('appointments').insert(parsed.value).select(APPOINTMENT_COLUMNS).single<AppointmentRow>();
    if (error) return dbError(error);
    return json(201, rowToAppointment(data));
  });

export const ALL: APIRoute = () => methodNotAllowed('GET, POST');
