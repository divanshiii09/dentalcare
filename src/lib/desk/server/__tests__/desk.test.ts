/**
 * Unit tests for the desk backend's validation and mapping. Run: `npm run test:desk`
 * (plain `node --test`; Node 24 strips the TypeScript types).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  concerns,
  istMidnightUtc,
  istToday,
  normalizePhone,
  parseAppointmentPatch,
  parseIsoDateTime,
  parseListQuery,
  parseNewAppointment,
  parsePatientQuery,
  toIstIso,
} from '../validate.ts';
import { rowToAppointment, rowToCourse, rowToPatient, websiteRequestRow, type AppointmentRow } from '../mapping.ts';
import { parseCoursePatch, parseNewCourse, parseNewPatient, parsePatientPatch } from '../validate.ts';

test('phone: Indian numbers in any common format → +91 E.164', () => {
  for (const s of ['9876543210', '98765 43210', '98765-43210', '098765 43210', '+91 98765 43210', '(+91) 98765-43210', '0091 9876543210', '919876543210']) {
    assert.equal(normalizePhone(s), '+919876543210', s);
  }
  assert.equal(normalizePhone('0191-245 6789'), '+911912456789'); // Jammu landline
});

test('phone: other countries and bad input', () => {
  assert.equal(normalizePhone('+971 50 123 4567'), '+971501234567');
  assert.equal(normalizePhone('00971501234567'), '+971501234567');
  for (const s of ['', '12345', '+91 98765', '+91 0876543210', '98765432101', 'abc', '+0123456789', '0876543210']) {
    assert.equal(normalizePhone(s), null, s);
  }
});

test('concerns mirror concernKeys in src/lib/booking.ts', () => {
  const src = readFileSync(new URL('../../../booking.ts', import.meta.url), 'utf8');
  const block = /export const concernKeys = \[([\s\S]*?)\] as const/.exec(src)?.[1] ?? '';
  const keys = [...block.matchAll(/'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual([...concerns], keys);
});

test('ISO date-times: offsets, Z, and clinic time when no offset', () => {
  assert.equal(parseIsoDateTime('2026-12-18T10:30+05:30'), '2026-12-18T05:00:00.000Z');
  assert.equal(parseIsoDateTime('2026-12-18T10:30'), '2026-12-18T05:00:00.000Z');
  assert.equal(parseIsoDateTime('2026-12-18T05:00:00Z'), '2026-12-18T05:00:00.000Z');
  assert.equal(parseIsoDateTime('2026-12-18T05:00:00.123456Z'), '2026-12-18T05:00:00.123Z');
  for (const s of ['2026-12-18', '2026-02-30T10:00', '18/12/2026 10:30', '2026-12-18T25:00', 'tomorrow']) {
    assert.equal(parseIsoDateTime(s), null, s);
  }
  assert.equal(toIstIso('2026-12-18T05:00:00+00:00'), '2026-12-18T10:30:00+05:30');
  assert.equal(istMidnightUtc('2026-12-18'), '2026-12-17T18:30:00.000Z');
  assert.equal(istToday(new Date('2026-12-17T19:00:00Z')), '2026-12-18');
});

test('new appointment: staff booking with a time is confirmed; without one, requested', () => {
  const now = new Date('2026-12-17T10:00:00Z');
  const r = parseNewAppointment(
    { source: 'phone', name: '  Asha   Devi ', phone: '98765 43210', concern: 'tooth-pain', remindersOptIn: true, start: '2026-12-18T10:30+05:30', note: 'Prefers evenings' },
    now,
  );
  assert.ok(r.ok);
  assert.deepEqual(r.value, {
    status: 'confirmed',
    source: 'phone',
    name: 'Asha Devi',
    phone: '+919876543210',
    concern: 'tooth-pain',
    preferred_day: null,
    preferred_time: null,
    start: '2026-12-18T05:00:00.000Z',
    duration_min: 30,
    dentist_id: null,
    reminders_opt_in: true,
    consent_at: '2026-12-17T10:00:00.000Z',
    note: 'Prefers evenings',
    lang: null,
    patient_id: null,
    course_id: null,
    sitting_no: null,
  });
  const hindi = parseNewAppointment({ source: 'whatsapp', name: 'Asha', phone: '9876543210', concern: null, remindersOptIn: false, lang: 'hi' });
  assert.ok(hindi.ok && hindi.value.lang === 'hi');
  const walkInLater = parseNewAppointment({ source: 'walk_in', name: 'Ravi', phone: '9876543210', concern: null, remindersOptIn: false });
  assert.ok(walkInLater.ok && walkInLater.value.status === 'requested' && walkInLater.value.start === null);
});

test('new appointment: rejects bad input with a readable message', () => {
  const base = { source: 'phone', name: 'Asha', phone: '9876543210', concern: null, remindersOptIn: false };
  const bad: [Record<string, unknown>, RegExp][] = [
    [{ ...base, source: 'email' }, /Source/],
    [{ ...base, name: 'A' }, /Name/],
    [{ ...base, name: 'x'.repeat(81) }, /Name/],
    [{ ...base, phone: '123' }, /Phone/],
    [{ ...base, concern: 'toothache' }, /Concern/],
    [{ ...base, note: 'x'.repeat(81) }, /Note/],
    [{ ...base, start: '18 Dec 10:30' }, /Start/],
    [{ ...base, durationMin: 0 }, /Duration/],
    [{ ...base, durationMin: 30.5 }, /Duration/],
    [{ ...base, dentistId: 'Dr X' }, /Dentist/],
    [{ ...base, preferredDay: 'monday' }, /Preferred day/],
    [{ ...base, preferredTime: 'night' }, /Preferred time/],
    [{ ...base, remindersOptIn: 'yes' }, /remindersOptIn/],
    [{ ...base, lang: 'pa' }, /Language/],
    [{ ...base, status: 'done' }, /Unknown field: status/],
    [{ ...base, symptoms: 'pain' }, /Unknown field: symptoms/],
  ];
  for (const [body, re] of bad) {
    const r = parseNewAppointment(body);
    assert.ok(!r.ok, JSON.stringify(body));
    assert.match(r.error, re);
  }
  assert.ok(!parseNewAppointment(null).ok);
  assert.ok(!parseNewAppointment([]).ok);
});

test('patch: only AppointmentPatch fields; null clears; confirmed needs a time', () => {
  const r = parseAppointmentPatch({ status: 'confirmed', start: '2026-12-18T10:30', note: '', dentistId: null });
  assert.ok(r.ok);
  assert.deepEqual(r.value, { status: 'confirmed', start: '2026-12-18T05:00:00.000Z', note: null, dentist_id: null });
  assert.deepEqual(parseAppointmentPatch({ status: 'arrived' }), { ok: true, value: { status: 'arrived' } });
  assert.deepEqual(parseAppointmentPatch({ reminderSentAt: '2026-12-17T18:00:00+05:30' }), {
    ok: true,
    value: { reminder_sent_at: '2026-12-17T12:30:00.000Z' },
  });
  assert.deepEqual(parseAppointmentPatch({ remindersOptIn: false }), { ok: true, value: { reminders_opt_in: false } });
  assert.deepEqual(parseAppointmentPatch({ remindersOptIn: true, note: 'Agreed at desk' }), {
    ok: true,
    value: { note: 'Agreed at desk', reminders_opt_in: true },
  });
  assert.deepEqual(parseAppointmentPatch({ lang: 'hi' }), { ok: true, value: { lang: 'hi' } });
  assert.deepEqual(parseAppointmentPatch({ lang: null }), { ok: true, value: { lang: null } });
  assert.deepEqual(parseAppointmentPatch({ remindersStoppedAt: '2026-12-17T20:30:00+05:30' }), {
    ok: true,
    value: { reminders_stopped_at: '2026-12-17T15:00:00.000Z' },
  });
  assert.deepEqual(parseAppointmentPatch({ remindersStoppedAt: null }), { ok: true, value: { reminders_stopped_at: null } });
  const errors: [unknown, RegExp][] = [
    [{}, /Nothing to change/],
    [{ remindersStoppedAt: 'yesterday' }, /remindersStoppedAt/],
    [{ remindersStoppedAt: true }, /remindersStoppedAt/],
    [{ lang: 'Hindi' }, /Language/],
    [{ remindersOptIn: null }, /remindersOptIn/],
    [{ remindersOptIn: 'no' }, /remindersOptIn/],
    [{ status: 'confirmed', start: null }, /needs a start time/],
    [{ status: 'gone' }, /Status/],
    [{ name: 'New name' }, /Unknown field: name/],
    [{ phone: '+919876543210' }, /Unknown field: phone/],
    [{ durationMin: null }, /Duration/],
    [{ note: 'x'.repeat(81) }, /Note/],
  ];
  for (const [body, re] of errors) {
    const p = parseAppointmentPatch(body);
    assert.ok(!p.ok, JSON.stringify(body));
    assert.match(p.error, re);
  }
});

test('list query: clinic days → UTC range; status filter; unscheduled requests', () => {
  const now = new Date('2026-12-17T10:00:00Z');
  const q = parseListQuery(new URLSearchParams('from=2026-12-14&to=2026-12-20&status=confirmed,arrived'), now);
  assert.ok(q.ok);
  assert.equal(q.value.fromUtc, '2026-12-13T18:30:00.000Z');
  assert.equal(q.value.toUtc, '2026-12-20T18:30:00.000Z');
  assert.deepEqual(q.value.statuses, ['confirmed', 'arrived']);
  assert.equal(q.value.includeUnscheduled, false);
  const today = parseListQuery(new URLSearchParams(''), now);
  assert.ok(today.ok && today.value.from === '2026-12-17' && today.value.to === '2026-12-17' && today.value.statuses === null && today.value.includeUnscheduled);
  const req = parseListQuery(new URLSearchParams('status=requested'), now);
  assert.ok(req.ok && req.value.includeUnscheduled);
  for (const qs of ['from=2026-12-20&to=2026-12-14', 'from=17-12-2026', 'status=lost', 'from=2026-01-01&to=2026-12-31']) {
    assert.ok(!parseListQuery(new URLSearchParams(qs), now).ok, qs);
  }
});

test('patient search: digits search the phone, text searches the name', () => {
  assert.deepEqual(parsePatientQuery('98765 43210'), { ok: true, value: { kind: 'phone', digits: '9876543210' } });
  assert.deepEqual(parsePatientQuery('098765-43210'), { ok: true, value: { kind: 'phone', digits: '9876543210' } });
  assert.deepEqual(parsePatientQuery('+91 98765'), { ok: true, value: { kind: 'phone', digits: '9198765' } });
  assert.deepEqual(parsePatientQuery('  asha  devi '), { ok: true, value: { kind: 'name', text: 'asha devi' } });
  assert.deepEqual(parsePatientQuery('a%_*(b)'), { ok: true, value: { kind: 'name', text: 'a b' } });
  for (const q of [null, '', '12', 'a', '%%']) assert.ok(!parsePatientQuery(q).ok, String(q));
});

test('row → Appointment: camelCase, clinic-time timestamps, defaults', () => {
  const row: AppointmentRow = {
    id: '6f1c1a8e-3f8e-4d7a-9b1e-0a2b3c4d5e6f',
    created_at: '2026-12-17T04:00:00.123+00:00',
    updated_at: '2026-12-17T04:05:00+00:00',
    status: 'confirmed',
    source: 'website',
    name: 'Asha Devi',
    phone: '+919876543210',
    concern: 'tooth-pain',
    preferred_day: 'earliest',
    preferred_time: 'morning',
    start: '2026-12-18T05:00:00+00:00',
    duration_min: null,
    dentist_id: 'dr-lead-dentist',
    reminders_opt_in: true,
    consent_at: '2026-12-17T04:00:00+00:00',
    note: null,
    reminder_sent_at: null,
    reminders_stopped_at: '2026-12-17T15:00:00+00:00',
    lang: 'hi',
    patient_id: '11111111-1111-4111-8111-111111111111',
    course_id: null,
    sitting_no: null,
  };
  assert.deepEqual(rowToAppointment(row), {
    id: row.id,
    createdAt: '2026-12-17T09:30:00+05:30',
    updatedAt: '2026-12-17T09:35:00+05:30',
    status: 'confirmed',
    source: 'website',
    name: 'Asha Devi',
    phone: '+919876543210',
    concern: 'tooth-pain',
    preferredDay: 'earliest',
    preferredTime: 'morning',
    start: '2026-12-18T10:30:00+05:30',
    durationMin: 30,
    dentistId: 'dr-lead-dentist',
    remindersOptIn: true,
    consentAt: '2026-12-17T09:30:00+05:30',
    note: null,
    reminderSentAt: null,
    lang: 'hi',
    remindersStoppedAt: '2026-12-17T20:30:00+05:30',
    patientId: '11111111-1111-4111-8111-111111111111',
    courseId: null,
    sittingNo: null,
  });
  assert.equal(rowToAppointment({ ...row, reminders_stopped_at: null }).remindersStoppedAt, null);
  assert.equal(rowToAppointment({ ...row, reminders_stopped_at: undefined }).remindersStoppedAt, null);
  assert.equal(rowToAppointment({ ...row, concern: 'retired-key' }).concern, null);
  assert.equal(rowToAppointment({ ...row, lang: null }).lang, null);
  assert.equal(rowToAppointment({ ...row, lang: 'fr' }).lang, null);
});

test('website request → row: requested, website, +91, consent now', () => {
  const now = new Date('2026-12-17T10:00:00Z');
  const row = websiteRequestRow({ name: 'Asha', phone: '9876543210', concern: null, day: '2026-12-19', time: 'evening', dentist: null, reminders: false, lang: 'hi' }, now);
  assert.equal(row.lang, 'hi');
  assert.equal(row.status, 'requested');
  assert.equal(row.source, 'website');
  assert.equal(row.phone, '+919876543210');
  assert.equal(row.preferred_day, '2026-12-19');
  assert.equal(row.preferred_time, 'evening');
  assert.equal(row.start, null);
  assert.equal(row.consent_at, '2026-12-17T10:00:00.000Z');
  assert.equal(websiteRequestRow({ name: 'A B', phone: '+971501234567', concern: null, day: 'earliest', time: 'any', dentist: null, reminders: true, lang: 'en' }, now).phone, '+971501234567');
});

test('auth links: invite / reset email links, token_hash links, failed links', async () => {
  // auth.ts touches import.meta.env only inside its functions, so Node can load it for the pure parser.
  const { parseAuthLink } = await import('../../auth.ts');
  const base = 'https://clinic.example/desk/set-password/';
  assert.deepEqual(parseAuthLink(`${base}#access_token=a.b.c&expires_in=3600&refresh_token=r1&token_type=bearer&type=invite`), {
    kind: 'session',
    type: 'invite',
    accessToken: 'a.b.c',
    refreshToken: 'r1',
  });
  assert.deepEqual(parseAuthLink(`${base}?token_hash=abc123&type=recovery`), { kind: 'token_hash', type: 'recovery', tokenHash: 'abc123' });
  assert.deepEqual(parseAuthLink(`${base}#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired`), {
    kind: 'error',
    code: 'otp_expired',
  });
  assert.deepEqual(parseAuthLink(`${base}?error=server_error`), { kind: 'error', code: 'server_error' });
  assert.equal(parseAuthLink(base), null);
  assert.equal(parseAuthLink(`${base}#access_token=a.b.c&refresh_token=r1&type=magiclink`), null); // only invite / recovery
  assert.equal(parseAuthLink(`${base}#type=invite`), null); // no tokens
});

// ---------------- patient records ----------------
const P_ID = '11111111-1111-4111-8111-111111111111';
const C_ID = '22222222-2222-4222-8222-222222222222';

test('records: new patient → row; alerts from the fixed list, in list order, no duplicates', () => {
  const now = new Date('2026-12-17T10:00:00Z');
  const r = parseNewPatient({ name: ' Asha  Devi ', phone: '98765 43210', birthYear: 1958, sex: 'female', lang: 'hi', alerts: ['pregnancy', 'diabetes', 'diabetes'], note: 'Prefers evenings' }, now);
  assert.deepEqual(r, {
    ok: true,
    value: { name: 'Asha Devi', phone: '+919876543210', birth_year: 1958, sex: 'female', lang: 'hi', alerts: ['diabetes', 'pregnancy'], note: 'Prefers evenings', reminders_opt_in: false, consent_at: '2026-12-17T10:00:00.000Z' },
  });
  // No remindersStoppedAt in the body → no column in the row, so the database gives the number's STOP.
  const stopped = parseNewPatient({ name: 'Asha', phone: '9876543210', remindersStoppedAt: '2026-12-17T20:30+05:30' }, now);
  assert.ok(stopped.ok && stopped.value.reminders_stopped_at === '2026-12-17T15:00:00.000Z');
  const bad: [Record<string, unknown>, RegExp][] = [
    [{ name: 'Asha', phone: '9876543210', remindersStoppedAt: 'today' }, /remindersStoppedAt/],
    [{ name: 'Asha', phone: '9876543210', alerts: ['cancer'] }, /Unknown alert: cancer/],
    [{ name: 'Asha', phone: '9876543210', alerts: 'diabetes' }, /alerts must be a list/],
    [{ name: 'Asha', phone: '9876543210', birthYear: 2027 }, /Birth year/],
    [{ name: 'Asha', phone: '9876543210', sex: 'f' }, /Sex/],
    [{ name: 'Asha', phone: '9876543210', diagnosis: 'x' }, /Unknown field: diagnosis/],
    [{ name: 'Asha' }, /Phone/],
  ];
  for (const [body, re] of bad) {
    const p = parseNewPatient(body, now);
    assert.ok(!p.ok, JSON.stringify(body));
    assert.match(p.error, re);
  }
});

test('records: patient patch, course create and patch', () => {
  assert.deepEqual(parsePatientPatch({ alerts: [], note: null, lang: 'en' }), { ok: true, value: { alerts: [], note: null, lang: 'en' } });
  assert.deepEqual(parsePatientPatch({ remindersStoppedAt: '2026-12-17T20:30:00+05:30' }), { ok: true, value: { reminders_stopped_at: '2026-12-17T15:00:00.000Z' } });
  assert.deepEqual(parsePatientPatch({ remindersStoppedAt: null }), { ok: true, value: { reminders_stopped_at: null } });
  for (const [body, re] of [[{}, /Nothing/], [{ remindersStoppedAt: 1 }, /remindersStoppedAt/], [{ alerts: null }, /list/], [{ remindersOptIn: null }, /true or false/], [{ consentAt: 'x' }, /Unknown field/], [{ name: null }, /Name/]] as [unknown, RegExp][]) {
    const p = parsePatientPatch(body);
    assert.ok(!p.ok, JSON.stringify(body));
    assert.match(p.error, re);
  }
  assert.deepEqual(parseNewCourse({ treatment: 'root-canal-treatment', sittingsPlanned: 3, area: ' 36 ' }), {
    ok: true,
    value: { treatment: 'root-canal-treatment', sittings_planned: 3, area: '36', dentist_id: null },
  });
  for (const [body, re] of [
    [{ treatment: 'botox', sittingsPlanned: 1 }, /Treatment/],
    [{ treatment: 'fillings', sittingsPlanned: 0 }, /Sittings/],
    [{ treatment: 'fillings', sittingsPlanned: 13 }, /Sittings/],
    [{ treatment: 'fillings', sittingsPlanned: 1, area: 'x'.repeat(41) }, /Area/],
    [{ treatment: 'fillings', sittingsPlanned: 1, sittingsDone: 1 }, /Unknown field/],
  ] as [unknown, RegExp][]) {
    const p = parseNewCourse(body);
    assert.ok(!p.ok, JSON.stringify(body));
    assert.match(p.error, re);
  }
  assert.deepEqual(parseCoursePatch({ status: 'stopped', sittingsPlanned: 4 }), { ok: true, value: { sittings_planned: 4, status: 'stopped' } });
  assert.ok(!parseCoursePatch({ sittingsDone: 2 }).ok);
  assert.ok(!parseCoursePatch({ status: 'finished' }).ok);
});

test('records: appointment link fields (patient → course → sitting)', () => {
  const base = { source: 'phone', name: 'Asha', phone: '9876543210', concern: null, remindersOptIn: false };
  const linked = parseNewAppointment({ ...base, patientId: P_ID, courseId: C_ID, sittingNo: 2 });
  assert.ok(linked.ok && linked.value.patient_id === P_ID && linked.value.course_id === C_ID && linked.value.sitting_no === 2);
  for (const [body, re] of [
    [{ ...base, courseId: C_ID }, /Link the patient/],
    [{ ...base, patientId: P_ID, sittingNo: 1 }, /sitting number needs/],
    [{ ...base, patientId: 'abc' }, /Patient is not valid/],
    [{ ...base, patientId: P_ID, courseId: C_ID, sittingNo: 13 }, /Sitting number/],
  ] as [unknown, RegExp][]) {
    const p = parseNewAppointment(body);
    assert.ok(!p.ok, JSON.stringify(body));
    assert.match(p.error, re);
  }
  assert.deepEqual(parseAppointmentPatch({ patientId: P_ID, courseId: C_ID, sittingNo: 1 }), { ok: true, value: { patient_id: P_ID, course_id: C_ID, sitting_no: 1 } });
  assert.deepEqual(parseAppointmentPatch({ patientId: null, courseId: null, sittingNo: null }), { ok: true, value: { patient_id: null, course_id: null, sitting_no: null } });
  assert.match((parseAppointmentPatch({ patientId: null, courseId: C_ID }) as { error: string }).error, /Link the patient/);
});

test('records: patient and course rows → contract objects; website request links one patient', () => {
  const p = rowToPatient({
    id: P_ID, created_at: '2026-12-17T04:00:00+00:00', updated_at: '2026-12-17T04:00:00+00:00', name: 'Asha', phone: '+919876543210',
    birth_year: null, sex: null, lang: 'xx', alerts: ['diabetes', 'retired-alert'], note: null, reminders_opt_in: null, consent_at: '2026-12-17T04:00:00+00:00',
  });
  assert.deepEqual([p.alerts, p.lang, p.remindersOptIn, p.remindersStoppedAt, p.createdAt], [['diabetes'], null, false, null, '2026-12-17T09:30:00+05:30']);
  assert.equal(
    rowToPatient({ id: P_ID, created_at: '2026-12-17T04:00:00+00:00', updated_at: '2026-12-17T04:00:00+00:00', name: 'Asha', phone: '+919876543210', birth_year: null, sex: null, lang: null, alerts: [], note: null, reminders_opt_in: false, reminders_stopped_at: '2026-12-17T15:00:00+00:00', consent_at: '2026-12-17T04:00:00+00:00' }).remindersStoppedAt,
    '2026-12-17T20:30:00+05:30',
  );
  const c = rowToCourse({
    id: C_ID, patient_id: P_ID, created_at: '2026-12-17T04:00:00+00:00', updated_at: '2026-12-17T04:00:00+00:00', treatment: 'root-canal-treatment',
    area: '36', sittings_planned: 3, sittings_done: 1, status: 'in_progress', dentist_id: null,
  });
  assert.deepEqual([c.patientId, c.sittingsPlanned, c.sittingsDone, c.status], [P_ID, 3, 1, 'in_progress']);
  const input = { name: 'Asha', phone: '9876543210', concern: null, day: 'earliest', time: 'any', dentist: null, reminders: false, lang: 'en' as const };
  assert.equal('patient_id' in websiteRequestRow(input), false);
  assert.equal((websiteRequestRow({ ...input, patientId: P_ID }) as { patient_id?: string }).patient_id, P_ID);
});
