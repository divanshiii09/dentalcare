/**
 * Desk data layer. Two implementations of one interface, each loaded only when it's used:
 *  - ApiClient (./api.ts): the HTTP API in ../types.ts, with the staff member's Supabase token.
 *  - DemoClient (./demo.ts): sample data in this browser only. The sample set is
 *    built in memory relative to today and written to storage only after the first change, so
 *    simply opening the desk stores nothing.
 */
import { isConfigured } from '../auth';
import type { NewCourse, NewPatient, Patient, PatientPatch, PatientRecord, RecordLink, TreatmentCourse } from '../records';
import type { Appointment, AppointmentPatch, AppointmentStatus, NewAppointment, Staff } from '../types';

/** An appointment as the desk holds it: the record links are there once the API has records. */
export type Appt = Appointment & Partial<RecordLink>;
export type ApptPatch = AppointmentPatch & Partial<RecordLink>;
export type NewAppt = NewAppointment & Partial<RecordLink>;

export interface DeskClient {
  readonly mode: 'demo' | 'live';
  /** Demo only: forget changes and start again from fresh sample data. */
  reset?(): void;
  me(): Promise<Staff>;
  /** Appointments starting between the two clinic dates (inclusive); with 'requested' in `status`, also the ones with no time. */
  list(from: string, to: string, status?: AppointmentStatus[]): Promise<Appt[]>;
  create(input: NewAppt): Promise<Appt>;
  update(id: string, patch: ApptPatch): Promise<Appt>;
  /** Phone digits or part of a name; newest first, at most 50. */
  search(q: string): Promise<Appt[]>;
  // Patient records (src/lib/desk/records.ts)
  searchPatients(q: string): Promise<Patient[]>;
  createPatient(input: NewPatient): Promise<Patient>;
  updatePatient(id: string, patch: PatientPatch): Promise<Patient>;
  record(id: string): Promise<PatientRecord>;
  createCourse(patientId: string, input: NewCourse): Promise<TreatmentCourse>;
}

export class DeskHttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

// ---------------------------------------------------------------------------------------------
// Which one
// ---------------------------------------------------------------------------------------------
export type Connection = { client: DeskClient; staff: Staff } | { signIn: true };

/**
 * Demo when the database isn't configured (or the API says 503). With a database: no token or a
 * 401/403 → the sign-in page.
 */
async function demo(): Promise<Connection> {
  const { DemoClient } = await import('./demo');
  const client = new DemoClient();
  return { client, staff: await client.me() };
}

export async function connect(): Promise<Connection> {
  if (!isConfigured()) return demo();
  const { ApiClient } = await import('./api');
  const api = new ApiClient();
  try {
    return { client: api, staff: await api.me() };
  } catch (e) {
    if (e instanceof DeskHttpError && e.status === 503) return demo();
    if (e instanceof DeskHttpError && (e.status === 401 || e.status === 403)) return { signIn: true };
    throw e;
  }
}
