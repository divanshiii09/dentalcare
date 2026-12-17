/**
 * /api/desk/records/<patientId>/
 *   GET   → PatientRecord: the patient, their treatment courses (newest first) and their appointments
 *           (newest first: unscheduled requests, then by start, latest first; max 200).
 *   PATCH body PatientPatch → Patient. Only the keys present change; consentAt never changes.
 */
import type { APIRoute } from 'astro';
import type { PatientRecord } from '../../../../../lib/desk/records';
import {
  APPOINTMENT_COLUMNS,
  COURSE_COLUMNS,
  PATIENT_COLUMNS,
  dbError,
  deskError,
  isUuid,
  json,
  methodNotAllowed,
  parsePatientPatch,
  readJson,
  rowToAppointment,
  rowToCourse,
  rowToPatient,
  withStaff,
  type AppointmentRow,
  type CourseRow,
  type PatientRow,
} from '../../../../../lib/desk/server/index.ts';

export const prerender = false;

const NOT_FOUND = 'Patient not found';
const MAX_APPOINTMENTS = 200;

export const GET: APIRoute = ({ request, params }) =>
  withStaff(request, async ({ db }) => {
    if (!isUuid(params.id)) return deskError(404, NOT_FOUND);
    const [patient, courses, appointments] = await Promise.all([
      db.from('patients').select(PATIENT_COLUMNS).eq('id', params.id).maybeSingle<PatientRow>(),
      db.from('treatment_courses').select(COURSE_COLUMNS).eq('patient_id', params.id).order('created_at', { ascending: false }).returns<CourseRow[]>(),
      db
        .from('appointments')
        .select(APPOINTMENT_COLUMNS)
        .eq('patient_id', params.id)
        .order('start', { ascending: false, nullsFirst: true })
        .order('created_at', { ascending: false })
        .limit(MAX_APPOINTMENTS)
        .returns<AppointmentRow[]>(),
    ]);
    for (const r of [patient, courses, appointments]) if (r.error) return dbError(r.error, NOT_FOUND);
    if (!patient.data) return deskError(404, NOT_FOUND);
    const record: PatientRecord = {
      patient: rowToPatient(patient.data),
      courses: (courses.data ?? []).map(rowToCourse),
      appointments: (appointments.data ?? []).map(rowToAppointment),
    };
    return json(200, record);
  });

export const PATCH: APIRoute = ({ request, params }) =>
  withStaff(request, async ({ db }) => {
    if (!isUuid(params.id)) return deskError(404, NOT_FOUND);
    const body = await readJson(request);
    if (!body.ok) return body.response;
    const parsed = parsePatientPatch(body.body);
    if (!parsed.ok) return deskError(400, parsed.error);
    const { data, error } = await db.from('patients').update(parsed.value).eq('id', params.id).select(PATIENT_COLUMNS).maybeSingle<PatientRow>();
    if (error) return dbError(error, NOT_FOUND);
    if (!data) return deskError(404, NOT_FOUND);
    return json(200, rowToPatient(data));
  });

export const ALL: APIRoute = () => methodNotAllowed('GET, PATCH');
