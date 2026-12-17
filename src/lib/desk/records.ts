/**
 * Appointment desk (V4) — patient records contract (the user's request, 2026-12-17).
 * READ-ONLY for the V4 sessions, like `types.ts`; ask the coordinating session for changes.
 *
 * Purpose: the front desk sees a returning patient's details and treatment courses, e.g.
 * "Root canal · tooth 36 · sitting 2 of 3 · next Fri 5:00 pm", without asking again.
 *
 * Privacy (DPDP): structured fields only. No free-text clinical notes, diagnoses or X-rays here;
 * medical alerts are a fixed list. Records are kept while the patient is active and for at least
 * 3 years after the last visit (matches the privacy notice); deleted on a verified request after that.
 */
import type { BookingRequest } from '../booking';
import type { Appointment } from './types';

export const treatmentIds = [
  'checkup-cleaning',
  'fillings',
  'root-canal-treatment',
  'extraction-wisdom-teeth',
  'dental-implants',
  'crowns-bridges',
  'dentures',
  'braces-aligners',
  'gum-treatment',
  'childrens-dentistry',
  'teeth-whitening',
] as const;
export type TreatmentId = (typeof treatmentIds)[number];

/** Safety alerts the dentist must see before treatment. Fixed list, no free text. */
export const medicalAlerts = [
  'diabetes',
  'blood_thinners',
  'heart_condition',
  'high_blood_pressure',
  'pregnancy',
  'allergy_local_anaesthetic',
  'allergy_penicillin',
] as const;
export type MedicalAlert = (typeof medicalAlerts)[number];

export interface Patient {
  id: string; // uuid
  createdAt: string;
  updatedAt: string;
  name: string;
  /** E.164. Family members may share one phone, so phone is not unique. */
  phone: string;
  birthYear: number | null;
  sex: 'female' | 'male' | 'other' | null;
  lang: BookingRequest['lang'] | null;
  alerts: MedicalAlert[];
  /** Short admin note, ≤ 80 chars, never clinical details ("Prefers evenings"). */
  note: string | null;
  /** Consent to check-up reminders (recalls). */
  remindersOptIn: boolean;
  /**
   * When this mobile number said STOP: no reminders at all, not even the 24-hour one. null = no STOP.
   * It belongs to the number: the database keeps it the same on every patient record and appointment
   * with this phone, so setting or clearing it here (or on one appointment) applies to all of them.
   * New records start with the number's STOP; only the front desk clears it (PATCH `remindersStoppedAt: null`).
   * Optional so an API that doesn't store it yet still conforms.
   */
  remindersStoppedAt?: string | null;
  /** When the patient agreed to the clinic keeping their record. */
  consentAt: string;
}

export type NewPatient = Pick<Patient, 'name' | 'phone'> &
  Partial<Pick<Patient, 'birthYear' | 'sex' | 'lang' | 'alerts' | 'note' | 'remindersOptIn' | 'remindersStoppedAt'>>;
export type PatientPatch = Partial<Omit<NewPatient, never>>;

export type CourseStatus = 'planned' | 'in_progress' | 'completed' | 'stopped';

/** One treatment that may take several sittings (e.g. root canal in 3 visits). */
export interface TreatmentCourse {
  id: string;
  patientId: string;
  createdAt: string;
  updatedAt: string;
  treatment: TreatmentId;
  /** Tooth or area, ≤ 40 chars, e.g. "36" or "Upper front". */
  area: string | null;
  sittingsPlanned: number; // 1–12
  /** Appointments in this course marked `done`. Kept in step by the server. */
  sittingsDone: number;
  status: CourseStatus; // becomes 'completed' when sittingsDone reaches sittingsPlanned
  dentistId: string | null;
}

export type NewCourse = Pick<TreatmentCourse, 'treatment' | 'sittingsPlanned'> &
  Partial<Pick<TreatmentCourse, 'area' | 'dentistId'>>;
export type CoursePatch = Partial<Pick<TreatmentCourse, 'area' | 'sittingsPlanned' | 'status' | 'dentistId'>>;

/** Appointment fields that link a visit to a patient and a course sitting. */
export interface RecordLink {
  patientId: string | null;
  courseId: string | null;
  /** Which sitting of the course this visit is (1-based). */
  sittingNo: number | null;
}
/** What `/api/desk/appointments/` returns once records exist; POST/PATCH accept these fields too. */
export type DeskAppointment = Appointment & RecordLink;

export interface PatientRecord {
  patient: Patient;
  courses: TreatmentCourse[];
  /** Newest first. */
  appointments: DeskAppointment[];
}

/**
 * HTTP API (same rules as `types.ts`: JSON, trailing slash, Bearer token, 503 when not configured).
 *   GET   /api/desk/records/?q=<phone digits or name>  → Patient[] (max 50)
 *   POST  /api/desk/records/                  body NewPatient   → Patient (201)
 *   GET   /api/desk/records/<patientId>/                        → PatientRecord
 *   PATCH /api/desk/records/<patientId>/      body PatientPatch → Patient
 *   POST  /api/desk/records/<patientId>/courses/  body NewCourse → TreatmentCourse (201)
 *   PATCH /api/desk/courses/<courseId>/       body CoursePatch  → TreatmentCourse
 * Appointments: GET returns DeskAppointment[]; POST/PATCH accept `patientId`, `courseId`, `sittingNo`.
 * A website request whose phone matches exactly one patient gets that `patientId` automatically;
 * otherwise the desk links it by hand ("Link to patient", suggestions by phone).
 */
