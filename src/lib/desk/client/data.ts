/**
 * Desk data layer. Two implementations of one interface:
 *  - ApiClient: the HTTP API in ../types.ts, with the staff member's Supabase token.
 *  - DemoClient (./demo.ts, loaded only in demo mode): sample data in this browser only. The sample set is
 *    built in memory relative to today and written to storage only after the first change, so
 *    simply opening the desk stores nothing.
 */
import { getToken, isConfigured } from '../auth';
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
// Live
// ---------------------------------------------------------------------------------------------
export class ApiClient implements DeskClient {
  readonly mode = 'live' as const;

  private async req<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = await getToken();
    if (!token) throw new DeskHttpError(401, 'Please sign in again');
    const res = await fetch(`/api/desk/${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, ...(init.body ? { 'Content-Type': 'application/json' } : {}) },
    });
    if (!res.ok) {
      let msg = `Something went wrong (${res.status})`;
      try {
        msg = ((await res.json()) as { error?: string }).error ?? msg;
      } catch {
        /* not JSON */
      }
      throw new DeskHttpError(res.status, msg);
    }
    return (await res.json()) as T;
  }

  me() {
    return this.req<Staff>('me/');
  }
  list(from: string, to: string, status?: AppointmentStatus[]) {
    const q = new URLSearchParams({ from, to });
    if (status?.length) q.set('status', status.join(','));
    return this.req<Appt[]>(`appointments/?${q}`);
  }
  /**
   * `lang` and `remindersStoppedAt` are newer than the first API: one that doesn't store them yet
   * answers 400 "Unknown field: <name>". Then the request goes again without that field (the desk
   * falls back to English); a request with nothing else left fails with a plain message instead.
   */
  private async sendWithOptional<T>(body: object, send: (b: object) => Promise<T>): Promise<T> {
    let b: Record<string, unknown> = { ...body };
    for (let i = 0; i < 2; i++) {
      try {
        return await send(b);
      } catch (e) {
        const field = e instanceof DeskHttpError && e.status === 400 ? /Unknown field: (lang|remindersStoppedAt)\b/.exec(e.message)?.[1] : undefined;
        if (!field || !(field in b)) throw e;
        const { [field]: _drop, ...rest } = b;
        if (!Object.keys(rest).length) throw new DeskHttpError(400, 'Reminders on/off needs the desk server update');
        b = rest;
      }
    }
    return send(b);
  }
  create(input: NewAppt) {
    return this.sendWithOptional(input, (b) => this.req<Appt>('appointments/', { method: 'POST', body: JSON.stringify(b) }));
  }
  update(id: string, patch: ApptPatch) {
    return this.sendWithOptional(patch, (b) => this.req<Appt>(`appointments/${encodeURIComponent(id)}/`, { method: 'PATCH', body: JSON.stringify(b) }));
  }
  search(q: string) {
    return this.req<Appt[]>(`patients/?${new URLSearchParams({ q })}`);
  }
  searchPatients(q: string) {
    return this.req<Patient[]>(`records/?${new URLSearchParams({ q })}`);
  }
  createPatient(input: NewPatient) {
    return this.req<Patient>('records/', { method: 'POST', body: JSON.stringify(input) });
  }
  updatePatient(id: string, patch: PatientPatch) {
    return this.req<Patient>(`records/${encodeURIComponent(id)}/`, { method: 'PATCH', body: JSON.stringify(patch) });
  }
  record(id: string) {
    return this.req<PatientRecord>(`records/${encodeURIComponent(id)}/`);
  }
  createCourse(patientId: string, input: NewCourse) {
    return this.req<TreatmentCourse>(`records/${encodeURIComponent(patientId)}/courses/`, { method: 'POST', body: JSON.stringify(input) });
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
  const api = new ApiClient();
  try {
    return { client: api, staff: await api.me() };
  } catch (e) {
    if (e instanceof DeskHttpError && e.status === 503) return demo();
    if (e instanceof DeskHttpError && (e.status === 401 || e.status === 403)) return { signIn: true };
    throw e;
  }
}
