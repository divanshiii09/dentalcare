/**
 * /api/desk/records/ — patient records (src/lib/desk/records.ts).
 *   GET  ?q=<phone digits or name> → Patient[] (most recently changed first, max 50)
 *   POST body NewPatient → Patient (201). consentAt = now (the patient agreed to the clinic keeping a record).
 */
import type { APIRoute } from 'astro';
import {
  PATIENT_COLUMNS,
  dbError,
  deskError,
  json,
  methodNotAllowed,
  parseNewPatient,
  parsePatientQuery,
  readJson,
  rowToPatient,
  withStaff,
  type PatientRow,
} from '../../../../lib/desk/server/index.ts';

export const prerender = false;

const MAX_RESULTS = 50;

export const GET: APIRoute = ({ request }) =>
  withStaff(request, async ({ db }) => {
    const q = parsePatientQuery(new URL(request.url).searchParams.get('q'));
    if (!q.ok) return deskError(400, q.error);
    const base = db.from('patients').select(PATIENT_COLUMNS);
    const filtered = q.value.kind === 'phone' ? base.like('phone', `%${q.value.digits}%`) : base.ilike('name', `%${q.value.text}%`);
    const { data, error } = await filtered.order('updated_at', { ascending: false }).limit(MAX_RESULTS).returns<PatientRow[]>();
    if (error) return dbError(error, 'Patient not found');
    return json(200, (data ?? []).map(rowToPatient));
  });

export const POST: APIRoute = ({ request }) =>
  withStaff(request, async ({ db }) => {
    const body = await readJson(request);
    if (!body.ok) return body.response;
    const parsed = parseNewPatient(body.body);
    if (!parsed.ok) return deskError(400, parsed.error);
    const { data, error } = await db.from('patients').insert(parsed.value).select(PATIENT_COLUMNS).single<PatientRow>();
    if (error) return dbError(error, 'Patient not found');
    return json(201, rowToPatient(data));
  });

export const ALL: APIRoute = () => methodNotAllowed('GET, POST');
