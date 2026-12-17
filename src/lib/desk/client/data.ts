/**
 * Desk data layer. Two implementations of one interface:
 *  - ApiClient: the HTTP API in ../types.ts, with the staff member's Supabase token.
 *  - DemoClient: sample data in this browser only (localStorage `desk-demo-v4`). The sample set is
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
import { addDays, nextClinicDays, startIso, todayYmd } from './time';

export interface DeskClient {
  readonly mode: 'demo' | 'live';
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
// Demo
// ---------------------------------------------------------------------------------------------
/** v4: patients, courses and a STOP (`remindersStoppedAt`) on Kiran (2026-12-17). Older saved demo data is dropped. */
const KEY = 'desk-demo-v4';
const OLD_KEYS = ['desk-demo-v1', 'desk-demo-v2', 'desk-demo-v3'];

/** Demo data: one shape for appointments, patients and courses. */
export interface DemoData {
  appointments: Appt[];
  patients: Patient[];
  courses: TreatmentCourse[];
}

/**
 * About a dozen clearly fictional appointments around today (names end in "Sample", numbers
 * 90000 000xx), six patients with treatment courses (root canal 2 of 3, implant 1 of 4, a finished
 * cleaning), and website requests not yet linked to a patient.
 */
export function demoSeed(now = new Date()): DemoData {
  const today = todayYmd(now);
  const tomorrow = addDays(today, 1);
  const iso = (minsAgo: number) => new Date(now.getTime() - minsAgo * 60_000).toISOString();
  const old = iso(60 * 24 * 60);
  let n = 0;
  const make = (p: Partial<Appt> & Pick<Appointment, 'name' | 'status' | 'source'>): Appt => {
    n += 1;
    const created = p.createdAt ?? iso(60 * 24 * 2);
    return {
      id: `demo-${n}`,
      createdAt: created,
      updatedAt: created,
      phone: `+9190000000${String(n).padStart(2, '0')}`,
      concern: null,
      preferredDay: null,
      preferredTime: null,
      start: null,
      durationMin: 30,
      dentistId: 'dr-lead-dentist',
      remindersOptIn: false,
      consentAt: created,
      note: null,
      reminderSentAt: null,
      lang: 'en',
      remindersStoppedAt: null,
      patientId: null,
      courseId: null,
      sittingNo: null,
      ...p,
    };
  };
  const patient = (id: string, p: Partial<Patient> & Pick<Patient, 'name' | 'phone'>): Patient => ({
    id: `demo-${id}`,
    createdAt: old,
    updatedAt: old,
    birthYear: null,
    sex: null,
    lang: 'en',
    alerts: [],
    note: null,
    remindersOptIn: false,
    consentAt: old,
    ...p,
  });
  const course = (id: string, patientId: string, c: Pick<TreatmentCourse, 'treatment' | 'sittingsPlanned'> & Partial<TreatmentCourse>): TreatmentCourse => ({
    id: `demo-${id}`,
    patientId: `demo-${patientId}`,
    createdAt: old,
    updatedAt: old,
    area: null,
    sittingsDone: 0,
    status: 'planned',
    dentistId: 'dr-lead-dentist',
    ...c,
  });
  const link = (p: string, c?: string, no?: number) => ({ patientId: `demo-${p}`, courseId: c ? `demo-${c}` : null, sittingNo: no ?? null });

  const patients = [
    patient('p1', { name: 'Arjun Sample', phone: '+919000000007', birthYear: 1978, sex: 'male', lang: 'hi', alerts: ['diabetes'], note: 'Prefers evenings' }),
    patient('p2', { name: 'Vikram Sample', phone: '+919000000009', birthYear: 1962, sex: 'male', alerts: ['blood_thinners'], remindersOptIn: true }),
    patient('p3', { name: 'Kavita Sample', phone: '+919000000004', birthYear: 1990, sex: 'female' }),
    patient('p4', { name: 'Neha Sample', phone: '+919000000008', birthYear: 2017, sex: 'female' }),
    patient('p5', { name: 'Pooja Sample', phone: '+919000000010', birthYear: 1985, sex: 'female', lang: 'hi', alerts: ['pregnancy'], remindersOptIn: true }),
    patient('p6', { name: 'Simran Sample', phone: '+919000000006', birthYear: 1995, sex: 'female' }),
  ];
  const courses = [
    course('c1', 'p1', { treatment: 'root-canal-treatment', area: '36', sittingsPlanned: 3 }),
    course('c2', 'p2', { treatment: 'dental-implants', area: 'Lower left', sittingsPlanned: 4 }),
    course('c3', 'p3', { treatment: 'checkup-cleaning', sittingsPlanned: 1 }),
    course('c4', 'p4', { treatment: 'fillings', area: 'Upper back', sittingsPlanned: 2 }),
    course('c5', 'p6', { treatment: 'root-canal-treatment', area: '46', sittingsPlanned: 3 }),
  ];
  const appointments = [
    // Website requests waiting for a time (not linked yet; Rohan shares Pooja's phone)
    make({ name: 'Asha Sample', status: 'requested', source: 'website', concern: 'tooth-pain', preferredDay: 'earliest', preferredTime: 'any', createdAt: iso(25), dentistId: null }),
    make({ name: 'Rohan Sample', status: 'requested', source: 'website', concern: 'check-up', preferredDay: tomorrow, preferredTime: 'morning', createdAt: iso(140), remindersOptIn: true, dentistId: null, lang: 'hi', phone: '+919000000010' }),
    make({ name: 'Meena Sample', status: 'requested', source: 'website', concern: 'braces', preferredDay: nextClinicDays(4, now)[3] ?? addDays(today, 3), preferredTime: 'evening', createdAt: iso(60 * 20), dentistId: null }),
    // Today
    make({ name: 'Kavita Sample', status: 'done', source: 'phone', concern: 'check-up', start: startIso(today, '10:00'), ...link('p3', 'c3', 1) }),
    make({ name: 'Imran Sample', status: 'no_show', source: 'website', concern: 'gums', start: startIso(today, '11:30') }),
    make({ name: 'Simran Sample', status: 'done', source: 'whatsapp', concern: 'root-canal', start: startIso(today, '17:00'), ...link('p6', 'c5', 2) }),
    make({ name: 'Arjun Sample', status: 'arrived', source: 'walk_in', concern: 'root-canal', start: startIso(today, '18:30'), note: 'Prefers evenings', lang: 'hi', ...link('p1', 'c1', 2) }),
    make({ name: 'Neha Sample', status: 'confirmed', source: 'website', concern: 'child', start: startIso(today, '19:30'), ...link('p4', 'c4', 1) }),
    // Tomorrow
    make({ name: 'Vikram Sample', status: 'confirmed', source: 'phone', concern: 'missing-teeth', start: startIso(tomorrow, '10:30'), remindersOptIn: true, ...link('p2', 'c2', 2) }),
    make({ name: 'Pooja Sample', status: 'confirmed', source: 'website', concern: 'tooth-pain', start: startIso(tomorrow, '17:30'), remindersOptIn: true, lang: 'hi', ...link('p5') }),
    // Replied STOP 3 days ago: no reminder button until staff turn reminders back on
    make({ name: 'Kiran Sample', status: 'confirmed', source: 'phone', concern: 'gums', start: startIso(tomorrow, '18:30'), remindersStoppedAt: iso(60 * 24 * 3) }),
    // Earlier sittings, so courses and visit history have a past
    make({ name: 'Arjun Sample', status: 'done', source: 'phone', concern: 'root-canal', start: startIso(addDays(today, -21), '11:00'), phone: '+919000000007', lang: 'hi', ...link('p1', 'c1', 1) }),
    make({ name: 'Simran Sample', status: 'done', source: 'phone', concern: 'root-canal', start: startIso(addDays(today, -14), '17:30'), phone: '+919000000006', ...link('p6', 'c5', 1) }),
    make({ name: 'Vikram Sample', status: 'done', source: 'phone', concern: 'missing-teeth', start: startIso(addDays(today, -35), '10:00'), phone: '+919000000009', remindersOptIn: true, ...link('p2', 'c2', 1) }),
  ];
  return recount({ appointments, patients, courses });
}

/** Sittings done = the course's visits marked done (the server does the same). */
function recount(d: DemoData): DemoData {
  for (const c of d.courses) {
    c.sittingsDone = d.appointments.filter((a) => a.courseId === c.id && a.status === 'done').length;
    if (c.status !== 'stopped') c.status = c.sittingsDone >= c.sittingsPlanned ? 'completed' : c.sittingsDone > 0 ? 'in_progress' : 'planned';
  }
  return d;
}

export class DemoClient implements DeskClient {
  readonly mode = 'demo' as const;
  private d: DemoData;

  constructor() {
    this.d = DemoClient.load() ?? demoSeed();
  }

  private static load(): DemoData | null {
    try {
      for (const k of OLD_KEYS) if (localStorage.getItem(k) !== null) localStorage.removeItem(k);
      const raw = localStorage.getItem(KEY);
      const data = raw ? (JSON.parse(raw) as Partial<DemoData>) : null;
      return data && Array.isArray(data.appointments) && Array.isArray(data.patients) && Array.isArray(data.courses) ? (data as DemoData) : null;
    } catch {
      return null;
    }
  }

  private save() {
    recount(this.d);
    try {
      localStorage.setItem(KEY, JSON.stringify(this.d));
    } catch {
      /* private mode or full: keep working in memory */
    }
  }

  /** Forget changes and start again from fresh sample data. */
  reset() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    this.d = demoSeed();
  }

  async me(): Promise<Staff> {
    return { id: 'demo', email: 'demo@example.com', name: 'Demo front desk', role: 'front_desk' };
  }

  async list(from: string, to: string, status?: AppointmentStatus[]) {
    const lo = Date.parse(`${from}T00:00:00+05:30`);
    const hi = Date.parse(`${addDays(to, 1)}T00:00:00+05:30`);
    return this.d.appointments
      .filter((a) => !status || status.includes(a.status))
      .filter((a) => (a.start ? Date.parse(a.start) >= lo && Date.parse(a.start) < hi : a.status === 'requested'))
      .map((a) => ({ ...a }));
  }

  async create(input: NewAppt) {
    const now = new Date().toISOString();
    const a: Appt = {
      id: `demo-${crypto.randomUUID()}`,
      createdAt: now,
      updatedAt: now,
      status: input.start ? 'confirmed' : 'requested',
      source: input.source,
      name: input.name,
      phone: input.phone,
      concern: input.concern,
      preferredDay: input.preferredDay ?? null,
      preferredTime: input.preferredTime ?? null,
      start: input.start ?? null,
      durationMin: input.durationMin ?? 30,
      dentistId: input.dentistId ?? null,
      remindersOptIn: input.remindersOptIn,
      consentAt: now,
      note: input.note ?? null,
      reminderSentAt: null,
      lang: input.lang ?? null,
      // Like the database: a STOP carries over from this number's most recently updated appointment.
      remindersStoppedAt:
        [...this.d.appointments].filter((r) => r.phone === input.phone).sort((x, y) => y.updatedAt.localeCompare(x.updatedAt))[0]?.remindersStoppedAt ??
        null,
      patientId: input.patientId ?? null,
      courseId: input.courseId ?? null,
      sittingNo: input.sittingNo ?? null,
    };
    this.d.appointments.push(a);
    this.save();
    return { ...a };
  }

  async update(id: string, patch: ApptPatch) {
    const a = this.d.appointments.find((r) => r.id === id);
    if (!a) throw new DeskHttpError(404, 'Appointment not found');
    Object.assign(a, patch, { updatedAt: new Date().toISOString() });
    this.save();
    return { ...a };
  }

  async search(q: string) {
    const digits = q.replace(/\D/g, '');
    const text = q.trim().toLowerCase();
    return this.d.appointments
      .filter((a) => (digits.length >= 3 ? a.phone.includes(digits) : text.length >= 2 && a.name.toLowerCase().includes(text)))
      .sort((a, b) => (b.start ?? b.createdAt).localeCompare(a.start ?? a.createdAt))
      .slice(0, 50)
      .map((a) => ({ ...a }));
  }

  async searchPatients(q: string) {
    const digits = q.replace(/\D/g, '');
    const text = q.trim().toLowerCase();
    return this.d.patients
      .filter((p) => (digits.length >= 3 ? p.phone.includes(digits) : text.length >= 2 && p.name.toLowerCase().includes(text)))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 50)
      .map((p) => ({ ...p }));
  }

  async createPatient(input: NewPatient) {
    const now = new Date().toISOString();
    const p: Patient = {
      id: `demo-${crypto.randomUUID()}`,
      createdAt: now,
      updatedAt: now,
      name: input.name,
      phone: input.phone,
      birthYear: input.birthYear ?? null,
      sex: input.sex ?? null,
      lang: input.lang ?? null,
      alerts: input.alerts ?? [],
      note: input.note ?? null,
      remindersOptIn: input.remindersOptIn ?? false,
      consentAt: now,
    };
    this.d.patients.push(p);
    this.save();
    return { ...p };
  }

  async updatePatient(id: string, patch: PatientPatch) {
    const p = this.d.patients.find((r) => r.id === id);
    if (!p) throw new DeskHttpError(404, 'Patient not found');
    Object.assign(p, patch, { updatedAt: new Date().toISOString() });
    this.save();
    return { ...p };
  }

  async record(id: string): Promise<PatientRecord> {
    const patient = this.d.patients.find((p) => p.id === id);
    if (!patient) throw new DeskHttpError(404, 'Patient not found');
    return {
      patient: { ...patient, alerts: [...patient.alerts] },
      courses: this.d.courses.filter((c) => c.patientId === id).map((c) => ({ ...c })),
      appointments: this.d.appointments
        .filter((a) => a.patientId === id)
        .sort((a, b) => (b.start ?? b.createdAt).localeCompare(a.start ?? a.createdAt))
        .map((a) => ({ ...a, patientId: a.patientId ?? null, courseId: a.courseId ?? null, sittingNo: a.sittingNo ?? null })),
    };
  }

  async createCourse(patientId: string, input: NewCourse) {
    const now = new Date().toISOString();
    const c: TreatmentCourse = {
      id: `demo-${crypto.randomUUID()}`,
      patientId,
      createdAt: now,
      updatedAt: now,
      treatment: input.treatment,
      area: input.area ?? null,
      sittingsPlanned: input.sittingsPlanned,
      sittingsDone: 0,
      status: 'planned',
      dentistId: input.dentistId ?? null,
    };
    this.d.courses.push(c);
    this.save();
    return { ...c };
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
export async function connect(): Promise<Connection> {
  if (!isConfigured()) {
    const client = new DemoClient();
    return { client, staff: await client.me() };
  }
  const api = new ApiClient();
  try {
    return { client: api, staff: await api.me() };
  } catch (e) {
    if (e instanceof DeskHttpError && e.status === 503) {
      const client = new DemoClient();
      return { client, staff: await client.me() };
    }
    if (e instanceof DeskHttpError && (e.status === 401 || e.status === 403)) return { signIn: true };
    throw e;
  }
}
