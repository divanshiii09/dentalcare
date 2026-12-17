/**
 * Appointment desk (V4) — database row (snake_case, supabase/migrations/0001_desk.sql) ↔ Appointment
 * (src/lib/desk/types.ts). Timestamps go out in clinic time ("…+05:30"). No runtime imports except
 * validate.ts, so `node --test` can load it.
 */
import type { Staff, StaffRole } from '../types';
import { medicalAlerts, type DeskAppointment, type MedicalAlert, type Patient, type TreatmentCourse } from '../records.ts';
import { concerns, DEFAULT_DURATION, toIstIso } from './validate.ts';

type Appointment = DeskAppointment;

export interface AppointmentRow {
  id: string;
  created_at: string;
  updated_at: string;
  status: Appointment['status'];
  source: Appointment['source'];
  name: string;
  phone: string;
  concern: string | null;
  preferred_day: string | null;
  preferred_time: string | null;
  start: string | null;
  duration_min: number | null;
  dentist_id: string | null;
  reminders_opt_in: boolean | null;
  consent_at: string;
  note: string | null;
  reminder_sent_at: string | null;
  reminders_stopped_at?: string | null;
  lang: string | null;
  patient_id: string | null;
  course_id: string | null;
  sitting_no: number | null;
}

/** Columns the API reads (never `select *`, so a later column is not sent to the desk by accident). */
export const APPOINTMENT_COLUMNS =
  'id,created_at,updated_at,status,source,name,phone,concern,preferred_day,preferred_time,start,duration_min,dentist_id,reminders_opt_in,consent_at,note,reminder_sent_at,reminders_stopped_at,lang,patient_id,course_id,sitting_no';

const ts = (v: string | null): string | null => (v ? toIstIso(v) : null);

/** Row → DeskAppointment (Appointment + RecordLink, src/lib/desk/records.ts). */
export function rowToAppointment(r: AppointmentRow): Appointment {
  return {
    id: r.id,
    createdAt: toIstIso(r.created_at),
    updatedAt: toIstIso(r.updated_at),
    status: r.status,
    source: r.source,
    name: r.name,
    phone: r.phone,
    concern: r.concern && (concerns as readonly string[]).includes(r.concern) ? (r.concern as Appointment['concern']) : null,
    preferredDay: r.preferred_day,
    preferredTime: r.preferred_time,
    start: ts(r.start),
    durationMin: r.duration_min ?? DEFAULT_DURATION,
    dentistId: r.dentist_id,
    remindersOptIn: r.reminders_opt_in === true,
    consentAt: toIstIso(r.consent_at),
    note: r.note,
    reminderSentAt: ts(r.reminder_sent_at),
    lang: r.lang === 'en' || r.lang === 'hi' ? r.lang : null,
    remindersStoppedAt: ts(r.reminders_stopped_at ?? null),
    patientId: r.patient_id ?? null,
    courseId: r.course_id ?? null,
    sittingNo: r.sitting_no ?? null,
  };
}

export interface PatientRow {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  phone: string;
  birth_year: number | null;
  sex: Patient['sex'];
  lang: string | null;
  alerts: string[] | null;
  note: string | null;
  reminders_opt_in: boolean | null;
  reminders_stopped_at?: string | null;
  consent_at: string;
}

export const PATIENT_COLUMNS = 'id,created_at,updated_at,name,phone,birth_year,sex,lang,alerts,note,reminders_opt_in,reminders_stopped_at,consent_at';

export function rowToPatient(r: PatientRow): Patient {
  return {
    id: r.id,
    createdAt: toIstIso(r.created_at),
    updatedAt: toIstIso(r.updated_at),
    name: r.name,
    phone: r.phone,
    birthYear: r.birth_year,
    sex: r.sex === 'female' || r.sex === 'male' || r.sex === 'other' ? r.sex : null,
    lang: r.lang === 'en' || r.lang === 'hi' ? r.lang : null,
    alerts: (r.alerts ?? []).filter((a): a is MedicalAlert => (medicalAlerts as readonly string[]).includes(a)),
    note: r.note,
    remindersOptIn: r.reminders_opt_in === true,
    remindersStoppedAt: ts(r.reminders_stopped_at ?? null),
    consentAt: toIstIso(r.consent_at),
  };
}

export interface CourseRow {
  id: string;
  patient_id: string;
  created_at: string;
  updated_at: string;
  treatment: TreatmentCourse['treatment'];
  area: string | null;
  sittings_planned: number;
  sittings_done: number;
  status: TreatmentCourse['status'];
  dentist_id: string | null;
}

export const COURSE_COLUMNS = 'id,patient_id,created_at,updated_at,treatment,area,sittings_planned,sittings_done,status,dentist_id';

export function rowToCourse(r: CourseRow): TreatmentCourse {
  return {
    id: r.id,
    patientId: r.patient_id,
    createdAt: toIstIso(r.created_at),
    updatedAt: toIstIso(r.updated_at),
    treatment: r.treatment,
    area: r.area,
    sittingsPlanned: r.sittings_planned,
    sittingsDone: r.sittings_done,
    status: r.status,
    dentistId: r.dentist_id,
  };
}

export interface StaffRow {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
}

export const STAFF_COLUMNS = 'id,email,name,role';

export function rowToStaff(r: StaffRow): Staff {
  return { id: r.id, email: r.email, name: r.name, role: r.role };
}

/** A website request (validated by src/lib/booking.ts) → the row the booking function inserts. */
export interface WebsiteRequestInput {
  name: string;
  /** 10-digit Indian mobile, or E.164 from a V3 video / patients-abroad form. */
  phone: string;
  concern: string | null;
  day: string;
  time: string;
  dentist: string | null;
  reminders: boolean;
  /** Language of the page the patient booked on. */
  lang: 'en' | 'hi';
  /** Short admin note, e.g. "Video consultation". */
  note?: string | null;
  /** The one patient record with this phone, if there is exactly one. */
  patientId?: string | null;
}

export function websiteRequestRow(b: WebsiteRequestInput, now = new Date()) {
  return {
    status: 'requested' as const,
    source: 'website' as const,
    name: b.name,
    phone: b.phone.startsWith('+') ? b.phone : `+91${b.phone}`,
    concern: b.concern,
    preferred_day: b.day,
    preferred_time: b.time,
    start: null,
    duration_min: DEFAULT_DURATION,
    dentist_id: b.dentist,
    reminders_opt_in: b.reminders,
    consent_at: now.toISOString(),
    lang: b.lang,
    note: b.note ? b.note.slice(0, 80) : null,
    // Only when saveWebsiteRequest() found exactly one patient record with this phone.
    ...(b.patientId ? { patient_id: b.patientId } : {}),
  };
}
