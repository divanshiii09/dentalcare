/**
 * The live desk client: the HTTP API in ../types.ts, with the staff member's Supabase token.
 * Loaded by ./data.ts `connect()` only when a database is configured, so demo mode never downloads it.
 */
import { getToken } from '../auth';
import type { NewCourse, NewPatient, Patient, PatientPatch, PatientRecord, TreatmentCourse } from '../records';
import type { AppointmentStatus, Staff } from '../types';
import { DeskHttpError, type Appt, type ApptPatch, type DeskClient, type NewAppt } from './data';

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
