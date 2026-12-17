// npm run test:desk:api — integration check of the BUILT function (npm run build first; build WITHOUT PUBLIC_SUPABASE_* set) against a mock Supabase + mock mail API (no network, no accounts).
import http from 'node:http';

import { fileURLToPath } from 'node:url';
const root = process.argv[2] ?? fileURLToPath(new URL('../../../../../', import.meta.url)).replace(/\/$/, '');
const fn = (await import(`${root}/.vercel/output/functions/_render.func/.vercel/output/server/entry.mjs`)).default;

const STAFF_ID = '11111111-1111-4111-8111-111111111111';
const OUTSIDER_ID = '22222222-2222-4222-8222-222222222222';
const APPT_ID = '6f1c1a8e-3f8e-4d7a-9b1e-0a2b3c4d5e6f';
const TAKEN_START = '2026-12-19T04:30:00.000Z'; // 10:00 am IST
const PATIENT_ID = '44444444-4444-4444-8444-444444444444';
const OTHER_PATIENT_ID = '55555555-5555-4555-8555-555555555555';
const COURSE_ID = '66666666-6666-4666-8666-666666666666';
const mock = { mailStatus: 200, dbStatus: 201, calls: [], patientMatches: [] };
const patientRow = (over = {}) => ({
  id: PATIENT_ID, created_at: '2026-12-01T04:00:00+00:00', updated_at: '2026-12-10T04:00:00+00:00', name: 'Record Patient', phone: '+919800000001',
  birth_year: 1958, sex: 'female', lang: 'hi', alerts: ['diabetes'], note: null, reminders_opt_in: true, consent_at: '2026-12-01T04:00:00+00:00', ...over,
});
const courseRow = (over = {}) => ({
  id: COURSE_ID, patient_id: PATIENT_ID, created_at: '2026-12-01T04:00:00+00:00', updated_at: '2026-12-10T04:00:00+00:00', treatment: 'root-canal-treatment',
  area: '36', sittings_planned: 3, sittings_done: 1, status: 'in_progress', dentist_id: null, ...over,
});
const row = (over = {}) => ({
  id: APPT_ID, created_at: '2026-12-17T04:00:00+00:00', updated_at: '2026-12-17T04:00:00+00:00', status: 'requested', source: 'website',
  name: 'Test Patient', phone: '+919876543210', concern: null, preferred_day: 'earliest', preferred_time: 'any', start: null,
  duration_min: 30, dentist_id: null, reminders_opt_in: false, consent_at: '2026-12-17T04:00:00+00:00', note: null, reminder_sent_at: null, ...over,
});

const server = http.createServer(async (req, res) => {
  let body = '';
  for await (const c of req) body += c;
  const url = new URL(req.url, 'http://x');
  const auth = req.headers.authorization ?? '';
  const call = { method: req.method, path: url.pathname, query: url.search, auth, body: body ? JSON.parse(body) : null, accept: req.headers.accept, prefer: req.headers.prefer };
  mock.calls.push(call);
  const send = (status, obj) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(obj === undefined ? '' : JSON.stringify(obj)); };
  const single = (req.headers.accept ?? '').includes('vnd.pgrst.object');
  if (url.pathname === '/mail') return send(mock.mailStatus, { id: 'm1' });
  if (url.pathname === '/auth/v1/user') {
    if (auth === 'Bearer good') return send(200, { id: STAFF_ID, aud: 'authenticated', role: 'authenticated', email: 'desk@example.com' });
    if (auth === 'Bearer outsider') return send(200, { id: OUTSIDER_ID, aud: 'authenticated', role: 'authenticated', email: 'x@example.com' });
    return send(401, { code: 401, error_code: 'bad_jwt', msg: 'invalid JWT' });
  }
  if (url.pathname === '/rest/v1/staff') {
    if (auth === 'Bearer good') return send(200, [{ id: STAFF_ID, email: 'desk@example.com', name: 'Front Desk', role: 'front_desk' }]);
    if (auth === 'Bearer outsider') return send(200, []);
    return send(401, { code: 'PGRST301', message: 'JWT invalid' });
  }
  if (url.pathname === '/rest/v1/patients') {
    if (auth === 'Bearer service-key') return send(200, mock.patientMatches);
    if (req.method === 'GET' && url.searchParams.get('id')) {
      const hit = url.searchParams.get('id') === `eq.${PATIENT_ID}`;
      return hit ? send(200, single ? patientRow() : [patientRow()]) : single ? send(406, { code: 'PGRST116', message: 'no rows' }) : send(200, []);
    }
    if (req.method === 'GET') return send(200, [patientRow()]);
    if (req.method === 'POST') { const r = patientRow({ ...call.body }); return send(201, single ? r : [r]); }
    if (req.method === 'PATCH') {
      if (!url.search.includes(PATIENT_ID)) return single ? send(406, { code: 'PGRST116', message: 'no rows' }) : send(200, []);
      const r = patientRow({ ...call.body }); return send(200, single ? r : [r]);
    }
  }
  if (url.pathname === '/rest/v1/treatment_courses') {
    if (req.method === 'GET') return send(200, [courseRow()]);
    if (req.method === 'POST') {
      if (call.body.patient_id !== PATIENT_ID) return send(409, { code: '23503', message: 'insert or update on table "treatment_courses" violates foreign key constraint "treatment_courses_patient_id_fkey"' });
      const r = courseRow({ ...call.body, sittings_done: 0, status: 'planned' }); return send(201, single ? r : [r]);
    }
    if (req.method === 'PATCH') {
      if (!url.search.includes(COURSE_ID)) return single ? send(406, { code: 'PGRST116', message: 'no rows' }) : send(200, []);
      const r = courseRow({ ...call.body }); return send(200, single ? r : [r]);
    }
  }
  if (url.pathname === '/rest/v1/appointments') {
    if (req.method === 'POST' && auth === 'Bearer service-key') {
      if (mock.dbStatus >= 400) return send(mock.dbStatus, { code: 'XX000', message: 'boom', details: 'Failing row contains (Test Patient, +919876543210)' });
      return send(201);
    }
    // A slot another confirmed visit already holds (0003's exclusion constraint), as PostgREST reports it.
    if ((req.method === 'POST' || req.method === 'PATCH') && call.body?.start === TAKEN_START) {
      return send(409, { code: '23P01', message: 'conflicting key value violates exclusion constraint "appointments_no_double_booking"', details: 'Key (secret)=(secret) conflicts with existing key (secret)' });
    }
    if (req.method === 'POST') { const r = row({ ...call.body, id: APPT_ID }); return send(201, single ? r : [r]); }
    if (req.method === 'PATCH') {
      if (call.body.patient_id === OTHER_PATIENT_ID) return send(409, { code: '23503', message: 'insert or update on table "appointments" violates foreign key constraint "appointments_course_patient_fkey"', details: 'Key (course_id, patient_id)=(secret) is not present' });
      if (call.body.status === 'confirmed' && !call.body.start) return send(400, { code: '23514', message: 'new row for relation "appointments" violates check constraint "appointments_confirmed_has_start"', details: 'Failing row contains (secret)' });
      if (!url.search.includes(APPT_ID)) return send(single ? 406 : 200, single ? { code: 'PGRST116', message: 'no rows' } : []);
      const r = row({ ...call.body }); return send(200, single ? r : [r]);
    }
    if (req.method === 'GET') {
      if (url.searchParams.get('patient_id')) return send(200, [row({ status: 'done', patient_id: PATIENT_ID, course_id: COURSE_ID, sitting_no: 1, start: '2026-12-10T05:00:00+00:00' })]);
      if (url.searchParams.get('start') === 'is.null') return send(200, [row()]);
      return send(200, [row({ status: 'confirmed', start: '2026-12-18T05:00:00+00:00' })]);
    }
  }
  send(404, { message: 'mock: unknown ' + url.pathname });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

function setEnv(e) {
  for (const k of ['MAIL_API_URL', 'MAIL_API_KEY', 'MAIL_FROM', 'MAIL_TO', 'DEV_ACCEPT', 'PUBLIC_SUPABASE_URL', 'PUBLIC_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY']) delete process.env[k];
  Object.assign(process.env, e);
}
const MAIL = { MAIL_API_URL: `${BASE}/mail`, MAIL_API_KEY: 'k', MAIL_FROM: 'a@example.com', MAIL_TO: 'b@example.com' };
const DB = { PUBLIC_SUPABASE_URL: BASE, PUBLIC_SUPABASE_ANON_KEY: 'anon-key', SUPABASE_SERVICE_ROLE_KEY: 'service-key' };

let ip = 0;
async function book() {
  mock.calls = [];
  const res = await fn.fetch(new Request('https://clinic.example/api/book/', {
    method: 'POST',
    headers: { accept: 'application/json', 'content-type': 'application/x-www-form-urlencoded', 'x-forwarded-for': `10.0.0.${++ip}`, 'x-real-ip': `10.0.0.${ip}` },
    body: 'name=Test+Patient&phone=98765+43210&consent=yes&elapsed=9000&reminders=yes&time=evening&concern=gums&lang=hi',
  }));
  return { status: res.status, body: await res.json(), mailCalls: mock.calls.filter((c) => c.path === '/mail').length, db: mock.calls.find((c) => c.path === '/rest/v1/appointments') };
}

const results = [];
const check = (label, cond, info = '') => { results.push([cond ? 'PASS' : 'FAIL', label, info]); };

// ---- /api/book/ ----
setEnv({}); let r = await book(); check('book: nothing configured → 503 (as before)', r.status === 503 && r.mailCalls === 0 && !r.db, r.status);
setEnv({ DEV_ACCEPT: '1' }); r = await book(); check('book: DEV_ACCEPT only → 200 (as before)', r.status === 200 && !r.db, r.status);
setEnv(MAIL); mock.mailStatus = 200; r = await book(); check('book: mail only, ok → 200, no DB call', r.status === 200 && r.mailCalls === 1 && !r.db, r.status);
setEnv(MAIL); mock.mailStatus = 500; r = await book(); check('book: mail only, fails → 502 (as before)', r.status === 502, r.status);
setEnv({ ...MAIL, ...DB }); mock.mailStatus = 200; mock.dbStatus = 201; r = await book();
check('book: mail ok + db ok → 200, both called', r.status === 200 && r.mailCalls === 1 && !!r.db, r.status);
check('book: saved row is requested/website/+91/lang hi, service key, no select', r.db && r.db.body.status === 'requested' && r.db.body.source === 'website' && r.db.body.phone === '+919876543210' && r.db.body.reminders_opt_in === true && r.db.body.preferred_time === 'evening' && r.db.body.concern === 'gums' && r.db.body.lang === 'hi' && r.db.auth === 'Bearer service-key' && !!r.db.body.consent_at, JSON.stringify(r.db?.body));
mock.mailStatus = 200; mock.dbStatus = 500; r = await book(); check('book: mail ok + db fails → 200', r.status === 200, r.status);
mock.mailStatus = 500; mock.dbStatus = 201; r = await book(); check('book: mail fails + db ok → 200', r.status === 200, r.status);
mock.mailStatus = 500; mock.dbStatus = 500; r = await book(); check('book: both fail → 502', r.status === 502, r.status);
setEnv(DB); mock.dbStatus = 201; r = await book(); check('book: db only, ok → 200', r.status === 200 && !!r.db && r.mailCalls === 0, r.status);
check('book: no patient match → no patient_id', r.db && !('patient_id' in r.db.body), JSON.stringify(r.db?.body));
mock.patientMatches = [{ id: PATIENT_ID }]; r = await book();
const lookup = mock.calls.find((c) => c.path === '/rest/v1/patients');
check('book: phone matches one patient → request linked', r.status === 200 && r.db?.body.patient_id === PATIENT_ID && decodeURIComponent(lookup?.query ?? '').includes('phone=eq.+919876543210'), JSON.stringify([r.db?.body.patient_id, lookup?.query]));
mock.patientMatches = [{ id: PATIENT_ID }, { id: OTHER_PATIENT_ID }]; r = await book();
check('book: shared family phone (2 matches) → not linked', r.status === 200 && r.db && !('patient_id' in r.db.body), JSON.stringify(r.db?.body));
mock.patientMatches = [];
setEnv(DB); mock.dbStatus = 500; r = await book(); check('book: db only, fails → 502', r.status === 502, r.status);

// ---- /api/desk/* ----
async function desk(method, path, { token, body } = {}) {
  mock.calls = [];
  const headers = { accept: 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  const res = await fn.fetch(new Request(`https://clinic.example${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }));
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null, headers: res.headers, calls: mock.calls };
}
setEnv({});
for (const [m, p] of [['GET', '/api/desk/me/'], ['GET', '/api/desk/appointments/'], ['POST', '/api/desk/appointments/'], ['PATCH', `/api/desk/appointments/${APPT_ID}/`], ['GET', '/api/desk/patients/?q=987']]) {
  const d = await desk(m, p, { token: 'good', body: m === 'GET' ? undefined : {} });
  check(`desk unconfigured: ${m} ${p} → 503 {error}`, d.status === 503 && typeof d.body.error === 'string' && d.calls.length === 0, d.status);
}
setEnv(DB);
let d = await desk('GET', '/api/desk/me/'); check('me: no token → 401', d.status === 401 && d.body.error, d.status);
d = await desk('GET', '/api/desk/me/', { token: 'junk' }); check('me: bad token → 401', d.status === 401, d.status);
d = await desk('GET', '/api/desk/me/', { token: 'outsider' }); check('me: not staff → 403', d.status === 403, d.status);
d = await desk('GET', '/api/desk/me/', { token: 'good' }); check('me: staff → 200 Staff', d.status === 200 && d.body.id === STAFF_ID && d.body.role === 'front_desk' && d.headers.get('cache-control') === 'no-store', JSON.stringify(d.body));
check('me: staff query uses the caller token (RLS)', d.calls.find((c) => c.path === '/rest/v1/staff')?.auth === 'Bearer good');
d = await desk('PUT', '/api/desk/me/', { token: 'good', body: {} }); check('me: PUT → 405', d.status === 405, d.status);

d = await desk('GET', '/api/desk/appointments/?from=2026-12-14&to=2026-12-20&status=requested,confirmed', { token: 'good' });
const q = d.calls.filter((c) => c.path === '/rest/v1/appointments').map((c) => decodeURIComponent(c.query));
check('list: 200, unscheduled requests first, then by start', d.status === 200 && d.body.length === 2 && d.body[0].start === null && d.body[1].start === '2026-12-18T10:30:00+05:30', JSON.stringify(d.body.map((a) => a.start)));
check('list: range query uses IST midnights + status filter', q.some((s) => s.includes('start=gte.2026-12-13T18:30:00.000Z') && s.includes('start=lt.2026-12-20T18:30:00.000Z') && s.includes('status=in.(requested,confirmed)')), q.join(' | '));
d = await desk('GET', '/api/desk/appointments/?status=confirmed', { token: 'good' });
check('list: status without requested → no unscheduled query', d.status === 200 && d.calls.filter((c) => c.path === '/rest/v1/appointments').length === 1, d.status);
d = await desk('GET', '/api/desk/appointments/?status=lost', { token: 'good' }); check('list: bad status → 400', d.status === 400, d.status);

d = await desk('POST', '/api/desk/appointments/', { token: 'good', body: { source: 'walk_in', name: 'Asha Devi', phone: '98765-43210', concern: 'check-up', remindersOptIn: false, start: '2026-12-17T17:00' } });
const ins = d.calls.find((c) => c.path === '/rest/v1/appointments');
check('create: 201 Appointment, confirmed, +91, IST start', d.status === 201 && d.body.status === 'confirmed' && d.body.phone === '+919876543210' && d.body.start === '2026-12-17T17:00:00+05:30', JSON.stringify(d.body));
check('create: insert as the caller (RLS), not service key', ins?.auth === 'Bearer good', ins?.auth);
d = await desk('POST', '/api/desk/appointments/', { token: 'good', body: { source: 'walk_in', name: 'A', phone: '1' } }); check('create: invalid → 400 {error}', d.status === 400 && /Name/.test(d.body.error), d.body?.error);

d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { status: 'confirmed', start: '2026-12-18T10:30+05:30' } });
check('patch: 200 Appointment', d.status === 200 && d.body.status === 'confirmed' && d.body.start === '2026-12-18T10:30:00+05:30', JSON.stringify(d.body));
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { status: 'confirmed', start: '2026-12-19T10:00+05:30' } });
check('patch: slot just taken (23P01) → 409 with a plain message, no row details', d.status === 409 && d.body.error === 'That time was just taken. Pick another time.' && !JSON.stringify(d.body).includes('secret'), JSON.stringify([d.status, d.body]));
d = await desk('POST', '/api/desk/appointments/', { token: 'good', body: { source: 'phone', name: 'Asha Devi', phone: '9876543210', concern: null, remindersOptIn: false, start: '2026-12-19T10:00' } });
check('post: slot just taken (23P01) → 409', d.status === 409 && d.body.error === 'That time was just taken. Pick another time.', JSON.stringify([d.status, d.body]));
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { status: 'confirmed' } });
check('patch: DB check "confirmed needs start" → 400, no row details leaked', d.status === 400 && d.body.error === 'A confirmed appointment needs a start time' && !JSON.stringify(d.body).includes('secret'), JSON.stringify(d.body));
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { remindersOptIn: false } });
const stop = d.calls.find((c) => c.method === 'PATCH');
check('patch: remindersOptIn false (STOP) → 200, sent as reminders_opt_in', d.status === 200 && d.body.remindersOptIn === false && stop?.body?.reminders_opt_in === false && Object.keys(stop.body).length === 1, JSON.stringify(stop?.body));
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { remindersOptIn: 'no' } }); check('patch: remindersOptIn not boolean → 400', d.status === 400, d.body?.error);
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { remindersStoppedAt: '2026-12-17T20:30+05:30' } });
const stopAt = d.calls.find((c) => c.method === 'PATCH');
check('patch: remindersStoppedAt (STOP) → 200, sent as reminders_stopped_at, read back in IST', d.status === 200 && stopAt?.body?.reminders_stopped_at === '2026-12-17T15:00:00.000Z' && Object.keys(stopAt.body).length === 1 && stopAt.query.includes('reminders_stopped_at') && d.body.remindersStoppedAt === '2026-12-17T20:30:00+05:30', JSON.stringify([stopAt?.body, d.body?.remindersStoppedAt]));
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { remindersStoppedAt: null } });
check('patch: remindersStoppedAt null (Undo) → 200, cleared', d.status === 200 && d.calls.find((c) => c.method === 'PATCH')?.body?.reminders_stopped_at === null && d.body.remindersStoppedAt === null, JSON.stringify(d.body?.remindersStoppedAt));
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { remindersStoppedAt: 'now' } }); check('patch: remindersStoppedAt not a time → 400', d.status === 400 && /remindersStoppedAt/.test(d.body?.error), d.body?.error);
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { lang: 'hi' } });
check('patch: lang hi → 200, returned as lang', d.status === 200 && d.body.lang === 'hi' && d.calls.find((c) => c.method === 'PATCH')?.body?.lang === 'hi', JSON.stringify(d.body?.lang));
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { lang: 'fr' } }); check('patch: lang fr → 400', d.status === 400, d.body?.error);
d = await desk('POST', '/api/desk/appointments/', { token: 'good', body: { source: 'whatsapp', name: 'Asha Devi', phone: '9876543210', concern: null, remindersOptIn: true, lang: 'hi' } });
check('create: lang hi saved and returned', d.status === 201 && d.body.lang === 'hi' && d.calls.find((c) => c.method === 'POST')?.body?.lang === 'hi', JSON.stringify(d.body?.lang));
d = await desk('PATCH', '/api/desk/appointments/not-a-uuid/', { token: 'good', body: { status: 'done' } }); check('patch: bad id → 404', d.status === 404, d.status);
d = await desk('PATCH', '/api/desk/appointments/33333333-3333-4333-8333-333333333333/', { token: 'good', body: { status: 'done' } }); check('patch: unknown id → 404', d.status === 404, d.status);
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { name: 'x' } }); check('patch: non-patch field → 400', d.status === 400, d.body?.error);

d = await desk('GET', '/api/desk/patients/?q=98765%2043210', { token: 'good' });
const pq = decodeURIComponent(d.calls.find((c) => c.path === '/rest/v1/appointments')?.query ?? '');
check('patients: phone digits → like filter, newest first, limit 50', d.status === 200 && pq.includes('phone=like.%9876543210%') && pq.includes('order=created_at.desc') && pq.includes('limit=50'), pq);
d = await desk('GET', '/api/desk/patients/?q=asha', { token: 'good' });
const nq = decodeURIComponent(d.calls.find((c) => c.path === '/rest/v1/appointments')?.query ?? '');
check('patients: name → ilike filter', nq.includes('name=ilike.%asha%'), nq);
d = await desk('GET', '/api/desk/patients/?q=', { token: 'good' }); check('patients: empty q → 400', d.status === 400, d.status);

// ---- records ----
setEnv({});
d = await desk('GET', '/api/desk/records/?q=asha', { token: 'good' }); check('records unconfigured → 503', d.status === 503, d.status);
setEnv(DB);
d = await desk('GET', '/api/desk/records/?q=asha'); check('records: no token → 401', d.status === 401, d.status);
d = await desk('GET', '/api/desk/records/?q=asha', { token: 'outsider' }); check('records: not staff → 403', d.status === 403, d.status);
d = await desk('GET', '/api/desk/records/?q=98000', { token: 'good' });
const rq = decodeURIComponent(d.calls.find((c) => c.path === '/rest/v1/patients')?.query ?? '');
check('records: search by phone → Patient[] (max 50)', d.status === 200 && d.body[0].id === PATIENT_ID && d.body[0].alerts[0] === 'diabetes' && rq.includes('phone=like.%98000%') && rq.includes('limit=50'), rq);
d = await desk('POST', '/api/desk/records/', { token: 'good', body: { name: 'New Patient', phone: '98765-43210', alerts: ['allergy_penicillin'], birthYear: 1990 } });
const pIns = d.calls.find((c) => c.path === '/rest/v1/patients' && c.method === 'POST');
check('records: create → 201 Patient, consent now, caller token', d.status === 201 && d.body.phone === '+919876543210' && pIns?.auth === 'Bearer good' && !!pIns?.body.consent_at, JSON.stringify(pIns?.body));
d = await desk('POST', '/api/desk/records/', { token: 'good', body: { name: 'New Patient', phone: '9876543210', alerts: ['cancer'] } }); check('records: unknown alert → 400', d.status === 400 && /Unknown alert/.test(d.body.error), d.body?.error);
d = await desk('GET', `/api/desk/records/${PATIENT_ID}/`, { token: 'good' });
check('record: GET → PatientRecord {patient, courses, appointments}', d.status === 200 && d.body.patient.id === PATIENT_ID && d.body.courses[0].sittingsDone === 1 && d.body.appointments[0].sittingNo === 1 && d.body.appointments[0].courseId === COURSE_ID, JSON.stringify(d.body).slice(0, 200));
d = await desk('GET', `/api/desk/records/${OTHER_PATIENT_ID}/`, { token: 'good' }); check('record: unknown id → 404', d.status === 404 && d.body.error === 'Patient not found', JSON.stringify(d.body));
d = await desk('GET', '/api/desk/records/nope/', { token: 'good' }); check('record: bad id → 404', d.status === 404, d.status);
d = await desk('PATCH', `/api/desk/records/${PATIENT_ID}/`, { token: 'good', body: { alerts: ['pregnancy', 'diabetes'], note: 'Prefers evenings' } });
check('record: PATCH → Patient', d.status === 200 && JSON.stringify(d.body.alerts) === '["diabetes","pregnancy"]' && d.body.note === 'Prefers evenings', JSON.stringify(d.body));
d = await desk('PATCH', `/api/desk/records/${PATIENT_ID}/`, { token: 'good', body: { consentAt: '2026-01-01T00:00Z' } }); check('record: consentAt not patchable → 400', d.status === 400, d.body?.error);
d = await desk('PATCH', `/api/desk/records/${PATIENT_ID}/`, { token: 'good', body: { remindersStoppedAt: '2026-12-17T20:30+05:30' } });
const pstop = d.calls.find((c) => c.method === 'PATCH');
check('record: remindersStoppedAt (STOP) → 200, sent as reminders_stopped_at, read back in IST', d.status === 200 && pstop?.body?.reminders_stopped_at === '2026-12-17T15:00:00.000Z' && Object.keys(pstop.body).length === 1 && pstop.query.includes('reminders_stopped_at') && d.body.remindersStoppedAt === '2026-12-17T20:30:00+05:30', JSON.stringify([pstop?.body, d.body?.remindersStoppedAt]));
d = await desk('PATCH', `/api/desk/records/${PATIENT_ID}/`, { token: 'good', body: { remindersStoppedAt: null } });
check('record: remindersStoppedAt null (reminders on) → 200', d.status === 200 && d.calls.find((c) => c.method === 'PATCH')?.body?.reminders_stopped_at === null && d.body.remindersStoppedAt === null, JSON.stringify(d.body?.remindersStoppedAt));
d = await desk('POST', `/api/desk/records/${PATIENT_ID}/courses/`, { token: 'good', body: { treatment: 'root-canal-treatment', sittingsPlanned: 3, area: '36' } });
check('course: create → 201 planned, 0 done', d.status === 201 && d.body.status === 'planned' && d.body.sittingsDone === 0 && d.body.patientId === PATIENT_ID, JSON.stringify(d.body));
d = await desk('POST', `/api/desk/records/${OTHER_PATIENT_ID}/courses/`, { token: 'good', body: { treatment: 'fillings', sittingsPlanned: 1 } }); check('course: unknown patient → 404', d.status === 404, JSON.stringify(d.body));
d = await desk('PATCH', `/api/desk/courses/${COURSE_ID}/`, { token: 'good', body: { status: 'stopped' } }); check('course: PATCH → TreatmentCourse', d.status === 200 && d.body.status === 'stopped', JSON.stringify(d.body));
d = await desk('PATCH', `/api/desk/courses/${COURSE_ID}/`, { token: 'good', body: { sittingsDone: 3 } }); check('course: sittingsDone not patchable → 400', d.status === 400, d.body?.error);
d = await desk('PATCH', `/api/desk/courses/${OTHER_PATIENT_ID}/`, { token: 'good', body: { status: 'stopped' } }); check('course: unknown id → 404', d.status === 404, d.status);
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { patientId: PATIENT_ID, courseId: COURSE_ID, sittingNo: 2 } });
check('appointment: link to patient + course sitting → 200 with RecordLink', d.status === 200 && d.body.patientId === PATIENT_ID && d.body.courseId === COURSE_ID && d.body.sittingNo === 2, JSON.stringify(d.body));
d = await desk('PATCH', `/api/desk/appointments/${APPT_ID}/`, { token: 'good', body: { patientId: OTHER_PATIENT_ID, courseId: COURSE_ID } });
check('appointment: course of another patient → 400, no details leaked', d.status === 400 && /another patient/.test(d.body.error) && !JSON.stringify(d.body).includes('secret'), JSON.stringify(d.body));
d = await desk('GET', '/api/desk/appointments/?status=confirmed', { token: 'good' });
check('appointments: GET includes RecordLink fields', d.status === 200 && 'patientId' in d.body[0] && 'courseId' in d.body[0] && 'sittingNo' in d.body[0] && decodeURIComponent(d.calls[d.calls.length - 1].query).includes('patient_id,course_id,sitting_no'), JSON.stringify(d.body[0]));

server.close();
for (const [s, l, i] of results) console.log(s, l, s === 'FAIL' ? `[${i}]` : '');
const failed = results.filter((x) => x[0] === 'FAIL').length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
