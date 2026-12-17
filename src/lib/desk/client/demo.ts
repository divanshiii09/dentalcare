/**
 * Demo mode: sample data in this browser only (localStorage `desk-demo-v4`). Loaded on demand by
 * ./data.ts `connect()`, so the live desk never downloads it. The sample set is built in memory
 * relative to today and written to storage only after the first change, so simply opening the desk
 * stores nothing.
 */
import type { NewCourse, NewPatient, Patient, PatientPatch, PatientRecord, TreatmentCourse } from '../records';
import type { Appointment, AppointmentStatus, Staff } from '../types';
import { DeskHttpError, type Appt, type ApptPatch, type DeskClient, type NewAppt } from './data';
import { addDays, nextClinicDays, startIso, todayYmd } from './time';

/** v4: patients, courses and a STOP (`remindersStoppedAt`) on Kiran (2026-12-17). Older saved demo data is dropped. */
const KEY = 'desk-demo-v4';
const BUSY: AppointmentStatus[] = ['confirmed', 'arrived', 'done'];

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
    remindersStoppedAt: null,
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

/** Search: 3+ digits of the number, or 2+ letters of the name. */
function matches(q: string) {
  const digits = q.replace(/\D/g, '');
  const text = q.trim().toLowerCase();
  return (r: { phone: string; name: string }) => (digits.length >= 3 ? r.phone.includes(digits) : text.length >= 2 && r.name.toLowerCase().includes(text));
}

export class DemoClient implements DeskClient {
  readonly mode = 'demo' as const;
  private d: DemoData;

  constructor() {
    this.d = DemoClient.load() ?? demoSeed();
  }

  private static load(): DemoData | null {
    try {
      for (let v = 1; v < 4; v++) localStorage.removeItem(`desk-demo-v${v}`); // older sample sets
      const raw = localStorage.getItem(KEY);
      const data = raw ? (JSON.parse(raw) as Partial<DemoData>) : null;
      return data && Array.isArray(data.appointments) && Array.isArray(data.patients) && Array.isArray(data.courses) ? (data as DemoData) : null;
    } catch {
      return null;
    }
  }

  /** Another tab may have saved since: work on the stored data (so two tabs can race for one slot). */
  private sync() {
    this.d = DemoClient.load() ?? this.d;
  }

  /** Like the database lock: one booking per dentist and time (no dentist yet = the clinic's one chair). */
  private clash(r: Appt) {
    const end = (x: Appt) => Date.parse(x.start!) + (x.durationMin || 30) * 60_000;
    const busy = (x: Appt) => !!x.start && BUSY.includes(x.status);
    if (busy(r) && this.d.appointments.some((x) => x.id !== r.id && busy(x) && (!x.dentistId || !r.dentistId || x.dentistId === r.dentistId) && Date.parse(x.start!) < end(r) && Date.parse(r.start!) < end(x)))
      throw new DeskHttpError(409, 'That time was just taken. Pick another time.');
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
    this.sync();
    const lo = Date.parse(`${from}T00:00:00+05:30`);
    const hi = Date.parse(`${addDays(to, 1)}T00:00:00+05:30`);
    return this.d.appointments
      .filter((a) => !status || status.includes(a.status))
      .filter((a) => (a.start ? Date.parse(a.start) >= lo && Date.parse(a.start) < hi : a.status === 'requested'))
      .map((a) => ({ ...a }));
  }

  async create(input: NewAppt) {
    this.sync();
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
      // Like the database: the number's STOP, whatever the reminders box says (only the desk clears it).
      remindersStoppedAt: this.stopOf(input.phone) ?? null,
      patientId: input.patientId ?? null,
      courseId: input.courseId ?? null,
      sittingNo: input.sittingNo ?? null,
    };
    this.clash(a);
    this.d.appointments.push(a);
    this.save();
    return { ...a };
  }

  async update(id: string, patch: ApptPatch) {
    this.sync();
    const a = this.d.appointments.find((r) => r.id === id);
    if (!a) throw new DeskHttpError(404, 'Appointment not found');
    this.clash({ ...a, ...patch });
    Object.assign(a, patch, { updatedAt: new Date().toISOString() });
    if (patch.remindersStoppedAt !== undefined) this.setStop(a.phone, patch.remindersStoppedAt);
    this.save();
    return { ...a };
  }

  async search(q: string) {
    this.sync();
    return this.d.appointments
      .filter(matches(q))
      .sort((a, b) => (b.start ?? b.createdAt).localeCompare(a.start ?? a.createdAt))
      .slice(0, 50)
      .map((a) => ({ ...a }));
  }

  async searchPatients(q: string) {
    this.sync();
    return this.d.patients
      .filter(matches(q))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 50)
      .map((p) => ({ ...p }));
  }

  /**
   * A STOP belongs to the mobile number and is the same on every row with it, as in the database.
   * stopOf gives undefined when the clinic doesn't know the number.
   */
  private stopOf(phone: string, not?: string) {
    const r = [...this.d.appointments, ...this.d.patients].find((r) => r.phone === phone && r.id !== not);
    return r && (r.remindersStoppedAt ?? null);
  }

  private setStop(phone: string, v: string | null) {
    for (const r of [...this.d.appointments, ...this.d.patients]) if (r.phone === phone) r.remindersStoppedAt = v;
  }

  async createPatient(input: NewPatient) {
    this.sync();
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
      remindersStoppedAt: this.stopOf(input.phone) ?? null, // the number's STOP, whatever the box or input says
      consentAt: now,
    };
    this.d.patients.push(p);
    this.save();
    return { ...p };
  }

  async updatePatient(id: string, patch: PatientPatch) {
    this.sync();
    const p = this.d.patients.find((r) => r.id === id);
    if (!p) throw new DeskHttpError(404, 'Patient not found');
    const moved = patch.phone !== undefined && patch.phone !== p.phone;
    Object.assign(p, patch, { updatedAt: new Date().toISOString() });
    if (patch.remindersStoppedAt !== undefined) this.setStop(p.phone, patch.remindersStoppedAt);
    else if (moved) {
      // The new number's STOP when the clinic knows the number; otherwise the record keeps its own.
      const s = this.stopOf(p.phone, p.id);
      if (s !== undefined) p.remindersStoppedAt = s;
    }
    this.save();
    return { ...p };
  }

  async record(id: string): Promise<PatientRecord> {
    this.sync();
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
    this.sync();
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
