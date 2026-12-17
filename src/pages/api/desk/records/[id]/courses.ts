/**
 * POST /api/desk/records/<patientId>/courses/  body NewCourse → TreatmentCourse (201).
 * Starts as "planned" with 0 sittings done; the database counts sittings as visits are marked done.
 */
import type { APIRoute } from 'astro';
import {
  COURSE_COLUMNS,
  dbError,
  deskError,
  isUuid,
  json,
  methodNotAllowed,
  parseNewCourse,
  readJson,
  rowToCourse,
  withStaff,
  type CourseRow,
} from '../../../../../lib/desk/server/index.ts';

export const prerender = false;

export const POST: APIRoute = ({ request, params }) =>
  withStaff(request, async ({ db }) => {
    if (!isUuid(params.id)) return deskError(404, 'Patient not found');
    const body = await readJson(request);
    if (!body.ok) return body.response;
    const parsed = parseNewCourse(body.body);
    if (!parsed.ok) return deskError(400, parsed.error);
    const { data, error } = await db
      .from('treatment_courses')
      .insert({ ...parsed.value, patient_id: params.id.toLowerCase() })
      .select(COURSE_COLUMNS)
      .single<CourseRow>();
    if (error) return dbError(error, 'Patient not found');
    return json(201, rowToCourse(data));
  });

export const ALL: APIRoute = () => methodNotAllowed('POST');
