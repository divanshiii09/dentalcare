/**
 * Appointment desk (V4) — server side. Used by src/pages/api/desk/* and src/pages/api/book.ts only.
 * Never import this folder from browser code: it reads SUPABASE_SERVICE_ROLE_KEY.
 */
export { readDeskEnv, deskConfigured, savingConfigured, type DeskEnv } from './env.ts';
export { staffClient, serviceClient } from './supabase.ts';
export { json, deskError, methodNotAllowed, withStaff, readJson, dbError, isUuid, type StaffContext } from './http.ts';
export {
  rowToAppointment,
  rowToStaff,
  rowToPatient,
  rowToCourse,
  websiteRequestRow,
  APPOINTMENT_COLUMNS,
  PATIENT_COLUMNS,
  COURSE_COLUMNS,
  type AppointmentRow,
  type PatientRow,
  type CourseRow,
} from './mapping.ts';
export { saveWebsiteRequest } from './save.ts';
export {
  parseNewAppointment,
  parseAppointmentPatch,
  parseListQuery,
  parsePatientQuery,
  parseNewPatient,
  parsePatientPatch,
  parseNewCourse,
  parseCoursePatch,
  normalizePhone,
} from './validate.ts';
