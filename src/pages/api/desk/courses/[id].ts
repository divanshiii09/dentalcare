/**
 * PATCH /api/desk/courses/<courseId>/  body CoursePatch → TreatmentCourse.
 * area, sittingsPlanned, status and dentistId only. Changing sittingsPlanned recomputes the status
 * (completed once sittingsDone reaches it) unless the course is stopped.
 */
import type { APIRoute } from 'astro';
import {
  COURSE_COLUMNS,
  dbError,
  deskError,
  isUuid,
  json,
  methodNotAllowed,
  parseCoursePatch,
  readJson,
  rowToCourse,
  withStaff,
  type CourseRow,
} from '../../../../lib/desk/server/index.ts';

export const prerender = false;

const NOT_FOUND = 'Treatment course not found';

export const PATCH: APIRoute = ({ request, params }) =>
  withStaff(request, async ({ db }) => {
    if (!isUuid(params.id)) return deskError(404, NOT_FOUND);
    const body = await readJson(request);
    if (!body.ok) return body.response;
    const parsed = parseCoursePatch(body.body);
    if (!parsed.ok) return deskError(400, parsed.error);
    const { data, error } = await db.from('treatment_courses').update(parsed.value).eq('id', params.id).select(COURSE_COLUMNS).maybeSingle<CourseRow>();
    if (error) return dbError(error, NOT_FOUND);
    if (!data) return deskError(404, NOT_FOUND);
    return json(200, rowToCourse(data));
  });

export const ALL: APIRoute = () => methodNotAllowed('PATCH');
