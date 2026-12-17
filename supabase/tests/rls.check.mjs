// npm run test:desk — runs supabase/migrations/0001_desk.sql in PGlite (Postgres 17, WASM) with a stub of Supabase's auth
// schema and roles, then checks RLS, grants, triggers, constraints and retention.
import { PGlite } from '@electric-sql/pglite';
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist';
import { readFileSync } from 'node:fs';

const sql = readFileSync(process.argv[2] ?? new URL('../migrations/0001_desk.sql', import.meta.url), 'utf8');
const recordsSql = readFileSync(new URL('../migrations/0002_records.sql', import.meta.url), 'utf8');
const lockSql = readFileSync(new URL('../migrations/0003_no_double_booking.sql', import.meta.url), 'utf8');
const unassignedSql = readFileSync(new URL('../migrations/0004_unassigned_blocks_all.sql', import.meta.url), 'utf8');
const db = new PGlite({ extensions: { btree_gist } });
const out = [];
const check = (label, cond, info = '') => out.push([cond ? 'PASS' : 'FAIL', label, info]);
async function fails(q, params) {
  try { await db.query(q, params); return null; } catch (e) { return e.message; }
}

await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth;
  create schema extensions;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
`);
await db.exec(sql);
check('migration runs (pg_cron absent → notice only)', true);
await db.exec(recordsSql);
check('records migration 0002 runs', true);
await db.exec(lockSql);
check('double-booking migration 0003 runs', true);
await db.exec(unassignedSql);
check('no-dentist migration 0004 runs', true);

const STAFF = '11111111-1111-4111-8111-111111111111';
const STAFF2 = '33333333-3333-4333-8333-333333333333';
const OUTSIDER = '22222222-2222-4222-8222-222222222222';
await db.exec(`
  insert into auth.users values ('${STAFF}', 'desk@example.com'), ('${STAFF2}', 'dr@example.com'), ('${OUTSIDER}', 'x@example.com');
  insert into public.staff (id, email, name, role) values ('${STAFF}', 'desk@example.com', 'Front Desk', 'front_desk'), ('${STAFF2}', 'dr@example.com', 'Dr X', 'dentist');
`);
const as = async (role, sub) => { await db.exec(`reset role; set request.jwt.claim.sub = '${sub ?? ''}'; set role ${role};`); };

// service role (booking function) inserts a website request
await as('service_role');
const ins = await fails(`insert into public.appointments (status, source, name, phone, preferred_day, preferred_time, reminders_opt_in, lang) values ('requested','website','Web Patient','+919876543210','earliest','any', true, 'hi')`);
check('service_role inserts a website request', ins === null, ins);

// staff
await as('authenticated', STAFF);
let r = await db.query(`select id, status from public.appointments`);
check('staff sees appointments', r.rows.length === 1);
const id = r.rows[0]?.id;
r = await db.query(`select id from public.staff`);
check('staff reads only their own staff row', r.rows.length === 1 && r.rows[0].id === STAFF);
r = await db.query(`insert into public.appointments (status, source, name, phone, start, consent_at) values ('confirmed','phone','Phone Patient','+919812345678', now() + interval '1 day', now()) returning id`);
check('staff inserts a booking', r.rows.length === 1);
const before = (await db.query(`select updated_at from public.appointments where id = $1`, [id])).rows[0].updated_at;
await new Promise((res) => setTimeout(res, 20));
r = await db.query(`update public.appointments set status = 'confirmed', start = now() + interval '2 hours' where id = $1 returning updated_at`, [id]);
check('staff confirms a request', r.rows.length === 1);
check('updated_at trigger bumps the time', r.rows[0] && new Date(r.rows[0].updated_at) > new Date(before));
r = await db.query(`select actor, from_status, to_status from public.appointment_events where appointment_id = $1 order by id`, [id]);
check('audit: insert + status change, actor = auth.uid()', r.rows.length === 2 && r.rows[0].actor === null && r.rows[1].actor === STAFF && r.rows[1].from_status === 'requested' && r.rows[1].to_status === 'confirmed', JSON.stringify(r.rows));
await db.query(`update public.appointments set note = 'Prefers evenings' where id = $1`, [id]);
r = await db.query(`select count(*)::int n from public.appointment_events where appointment_id = $1`, [id]);
check('audit: non-status change writes no event', r.rows[0].n === 2);
check('staff cannot change name (column grant)', /permission denied/.test(await fails(`update public.appointments set name = 'X' where id = $1`, [id]) ?? ''));
check('staff cannot change phone (column grant)', /permission denied/.test(await fails(`update public.appointments set phone = '+919999999999' where id = $1`, [id]) ?? ''));
r = await db.query(`update public.appointments set reminders_opt_in = false where id = $1 returning reminders_opt_in`, [id]);
check('staff can switch reminders off (STOP)', r.rows.length === 1 && r.rows[0].reminders_opt_in === false);
check('staff cannot change consent_at (column grant)', /permission denied/.test(await fails(`update public.appointments set consent_at = now() where id = $1`, [id]) ?? ''));
check('staff cannot change source (column grant)', /permission denied/.test(await fails(`update public.appointments set source = 'phone' where id = $1`, [id]) ?? ''));
r = await db.query(`update public.appointments set lang = 'en' where id = $1 returning lang`, [id]);
check('staff can set the message language', r.rows.length === 1 && r.rows[0].lang === 'en');
check('check: lang is en or hi', /check constraint/.test(await fails(`update public.appointments set lang = 'fr' where id = $1`, [id]) ?? ''));
r = await db.query(`insert into public.appointments (source, name, phone, lang) values ('whatsapp','Hindi Patient','+919811111111','hi') returning lang`);
check('staff can add a booking with a language', r.rows[0]?.lang === 'hi');
check('staff cannot delete', /permission denied/.test(await fails(`delete from public.appointments where id = $1`, [id]) ?? ''));
check('staff cannot write the audit', /permission denied/.test(await fails(`insert into public.appointment_events (appointment_id, to_status) values ($1, 'done')`, [id]) ?? ''));
check('staff cannot add staff', /permission denied/.test(await fails(`insert into public.staff (id, email, name) values ('${OUTSIDER}', 'x@example.com', 'X')`) ?? ''));
check('check: confirmed needs start', /appointments_confirmed_has_start/.test(await fails(`update public.appointments set start = null where id = $1`, [id]) ?? ''));
check('check: phone must be E.164', /check constraint/.test(await fails(`insert into public.appointments (source, name, phone) values ('phone','Bad Phone','98765 43210')`) ?? ''));
check('check: note ≤ 80', /check constraint/.test(await fails(`update public.appointments set note = repeat('x', 81) where id = $1`, [id]) ?? ''));
check('check: status list', /check constraint/.test(await fails(`update public.appointments set status = 'lost' where id = $1`, [id]) ?? ''));
check('check: source list', /check constraint/.test(await fails(`insert into public.appointments (source, name, phone) values ('email','Some One','+919876543210')`) ?? ''));
r = await db.query(`select count(*)::int n from public.appointment_events`);
check('staff reads the audit', r.rows[0].n >= 3);

// signed-in user without a staff row
await as('authenticated', OUTSIDER);
r = await db.query(`select * from public.appointments`);
check('non-staff sees no appointments', r.rows.length === 0);
r = await db.query(`select * from public.staff`);
check('non-staff sees no staff rows', r.rows.length === 0);
check('non-staff cannot insert', /row-level security/.test(await fails(`insert into public.appointments (source, name, phone) values ('phone','Some One','+919876543210')`) ?? ''));
r = await db.query(`update public.appointments set status = 'cancelled' where id = $1 returning id`, [id]);
check('non-staff updates nothing', r.rows.length === 0);
r = await db.query(`select * from public.appointment_events`);
check('non-staff sees no audit', r.rows.length === 0);

// anon
await as('anon');
check('anon cannot read appointments', /permission denied/.test(await fails(`select * from public.appointments`) ?? ''));
check('anon cannot insert appointments', /permission denied/.test(await fails(`insert into public.appointments (source, name, phone) values ('website','Some One','+919876543210')`) ?? ''));
check('anon cannot read staff', /permission denied/.test(await fails(`select * from public.staff`) ?? ''));
check('anon cannot call is_staff()', /permission denied/.test(await fails(`select public.is_staff()`) ?? ''));
check('anon cannot run retention', /permission denied/.test(await fails(`select public.desk_retention()`) ?? ''));
await as('authenticated', STAFF);
check('staff cannot run retention', /permission denied/.test(await fails(`select public.desk_retention()`) ?? ''));

// retention (as the database owner, like pg_cron)
await db.exec(`reset role;`);
await db.exec(`
  insert into public.appointments (status, source, name, phone, start, created_at, updated_at) values
    ('requested','website','Old Request','+919876543210', null, now() - interval '100 days', now() - interval '100 days'),
    ('cancelled','phone','Old Cancel','+919876543210', now() - interval '95 days', now() - interval '100 days', now() - interval '95 days'),
    ('no_show','phone','Old No Show','+919876543210', now() - interval '95 days', now() - interval '100 days', now() - interval '91 days'),
    ('done','phone','Old Visit','+919876543210', now() - interval '95 days', now() - interval '100 days', now() - interval '95 days'),
    ('cancelled','phone','Recent Cancel','+919876543210', now() - interval '10 days', now() - interval '100 days', now() - interval '89 days');
`);
r = await db.query(`select public.desk_retention() as n`);
check('retention deletes 3 old requested/cancelled/no_show rows', r.rows[0].n === 3, JSON.stringify(r.rows));
r = await db.query(`select name from public.appointments order by name`);
check('retention keeps visits and recent rows', JSON.stringify(r.rows.map((x) => x.name)) === JSON.stringify(['Hindi Patient', 'Old Visit', 'Phone Patient', 'Recent Cancel', 'Web Patient']), JSON.stringify(r.rows.map((x) => x.name)));

// ---------------- reminders STOP (reminders_stopped_at) ----------------
const STOP_PHONE = '+919800000001';
await as('authenticated', STAFF);
r = await db.query(`insert into public.appointments (source, name, phone, reminders_opt_in) values ('phone','Stop Patient',$1,true) returning id, reminders_stopped_at`, [STOP_PHONE]);
const stopId = r.rows[0].id;
check('stop: a new number starts with reminders on', r.rows[0].reminders_stopped_at === null);
r = await db.query(`update public.appointments set reminders_stopped_at = now() where id = $1 returning reminders_stopped_at, reminders_opt_in`, [stopId]);
check('stop: staff record a STOP; the check-up opt-in is left as it was', r.rows.length === 1 && r.rows[0].reminders_stopped_at !== null && r.rows[0].reminders_opt_in === true);
await as('service_role');
r = await db.query(`insert into public.appointments (status, source, name, phone, reminders_opt_in) values ('requested','website','Stop Patient',$1,false) returning reminders_stopped_at`, [STOP_PHONE]);
check('stop: carries to a later website request from that number', r.rows[0]?.reminders_stopped_at != null);
await as('authenticated', STAFF);
r = await db.query(`insert into public.appointments (source, name, phone, reminders_opt_in) values ('walk_in','Stop Patient',$1,false) returning reminders_stopped_at`, [STOP_PHONE]);
check('stop: carries to a later staff booking from that number', r.rows[0]?.reminders_stopped_at != null);
r = await db.query(`insert into public.appointments (source, name, phone, reminders_opt_in) values ('phone','Other Patient','+919800000002',false) returning reminders_stopped_at`);
check('stop: other numbers are not affected', r.rows[0]?.reminders_stopped_at === null);
check('stop: staff cannot set it when adding a booking (column grant)', /permission denied/.test(await fails(`insert into public.appointments (source, name, phone, reminders_stopped_at) values ('phone','Some One','+919800000003', now())`) ?? ''));
r = await db.query(`update public.appointments set reminders_stopped_at = null where phone = $1 returning id`, [STOP_PHONE]);
check('stop: Undo clears it on every visit of that number', r.rows.length === 3, String(r.rows.length));
r = await db.query(`insert into public.appointments (source, name, phone, reminders_opt_in) values ('phone','Stop Patient',$1,false) returning reminders_stopped_at`, [STOP_PHONE]);
check('stop: after Undo, new bookings have reminders on', r.rows[0]?.reminders_stopped_at === null);
await db.query(`update public.appointments set reminders_stopped_at = now() where phone = $1`, [STOP_PHONE]);
await new Promise((res) => setTimeout(res, 20)); // distinct updated_at (PGlite's clock is coarse)
await as('service_role');
r = await db.query(`insert into public.appointments (status, source, name, phone, reminders_opt_in) values ('requested','website','Stop Patient',$1,true) returning reminders_stopped_at`, [STOP_PHONE]);
check('stop: a website request with the reminders box ticked still starts stopped (only the desk clears a STOP)', r.rows[0]?.reminders_stopped_at != null);
await as('authenticated', STAFF);
r = await db.query(`insert into public.appointments (source, name, phone, reminders_opt_in) values ('phone','Stop Patient',$1,true) returning reminders_stopped_at`, [STOP_PHONE]);
check('stop: a desk booking with the reminders box ticked starts stopped too', r.rows[0]?.reminders_stopped_at != null);
await db.exec(`reset role; delete from public.appointments where phone in ('${STOP_PHONE}', '+919800000002');`);


// ---------------- no double booking (0003) ----------------
const codeOf = async (q, params) => { try { await db.query(q, params); return null; } catch (e) { return e.code ?? e.message; } };
const LOCK = '+919800000021';
const slot = (hm) => `2030-01-07 ${hm}:00+05:30`;
const book = (status, hm, dentist = null) => codeOf(`insert into public.appointments (source, name, phone, status, start, dentist_id) values ('phone','Lock Patient',$1,$2,$3,$4)`, [LOCK, status, slot(hm), dentist]);
await as('authenticated', STAFF);
check('lock: the first confirm of a slot succeeds', (await book('confirmed', '10:00')) === null);
check('lock: a second confirm of the same slot fails (23P01)', (await book('confirmed', '10:00')) === '23P01');
check('lock: an overlapping time fails too', (await book('confirmed', '10:15')) === '23P01');
check('lock: back-to-back visits are fine (10:30 after 10:00–10:30)', (await book('confirmed', '10:30')) === null);
check('lock: a dentist visit clashes with a no-dentist visit', (await book('confirmed', '10:00', 'dr-lead-dentist')) === '23P01');
check('lock: a no-dentist visit clashes with a dentist visit', (await book('confirmed', '14:00', 'dr-a')) === null && (await book('confirmed', '14:10')) === '23P01');
check('lock: two different dentists can share a time', (await book('confirmed', '14:00', 'dr-b')) === null);
check('lock: the same dentist cannot', (await book('confirmed', '14:00', 'dr-a')) === '23P01');
check('lock: a requested row with that time does not hold the slot', (await book('requested', '10:00')) === null);
const lockRow = async (status, hm) => (await db.query(`select id from public.appointments where phone = $1 and status = $2 and start = $3 and dentist_id is null`, [LOCK, status, slot(hm)])).rows[0].id;
const pending = await lockRow('requested', '10:00');
check('lock: confirming it while the slot is taken fails', (await codeOf(`update public.appointments set status = 'confirmed' where id = $1`, [pending])) === '23P01');
const later = await lockRow('confirmed', '10:30');
check('lock: moving a booking onto a taken time fails', (await codeOf(`update public.appointments set start = $2 where id = $1`, [later, slot('10:10')])) === '23P01');
check('lock: an arrived visit still holds the slot', (await codeOf(`update public.appointments set status = 'arrived' where id = $1`, [later])) === null && (await book('confirmed', '10:45')) === '23P01');
await db.query(`update public.appointments set status = 'cancelled' where id = $1`, [await lockRow('confirmed', '10:00')]);
check('lock: cancelling frees the slot', (await codeOf(`update public.appointments set status = 'confirmed' where id = $1`, [pending])) === null);
await db.query(`update public.appointments set status = 'no_show' where id = $1`, [pending]);
check('lock: a no-show frees the slot', (await book('confirmed', '10:00')) === null);
await db.exec(`reset role;`);
await db.query(`delete from public.appointments where phone = $1`, [LOCK]);

// ---------------- patient records (0002) ----------------
await as('authenticated', STAFF);
const P = (await db.query(`insert into public.patients (name, phone, alerts, lang) values ('Record Patient','+919800000001', array['diabetes'], 'hi') returning id, alerts`)).rows[0];
check('records: staff adds a patient with alerts', P && P.alerts.length === 1);
const P2 = (await db.query(`insert into public.patients (name, phone) values ('Other Patient','+919800000002') returning id`)).rows[0];
check('records: unknown alert rejected', /check constraint/.test(await fails(`insert into public.patients (name, phone, alerts) values ('X Y','+919800000003', array['cancer'])`) ?? ''));
check('records: note ≤ 80', /check constraint/.test(await fails(`update public.patients set note = repeat('x', 81) where id = $1`, [P.id]) ?? ''));
check('records: staff cannot change consent_at', /permission denied/.test(await fails(`update public.patients set consent_at = now() where id = $1`, [P.id]) ?? ''));
check('records: staff cannot delete patients', /permission denied/.test(await fails(`delete from public.patients where id = $1`, [P.id]) ?? ''));
const C = (await db.query(`insert into public.treatment_courses (patient_id, treatment, area, sittings_planned) values ($1, 'root-canal-treatment', '36', 3) returning id, status, sittings_done`, [P.id])).rows[0];
check('records: course starts planned, 0 done', C.status === 'planned' && C.sittings_done === 0);
check('records: area ≤ 40', /check constraint/.test(await fails(`update public.treatment_courses set area = repeat('x', 41) where id = $1`, [C.id]) ?? ''));
check('records: sittings 1–12', /check constraint/.test(await fails(`update public.treatment_courses set sittings_planned = 13 where id = $1`, [C.id]) ?? ''));
check('records: unknown treatment rejected', /check constraint/.test(await fails(`insert into public.treatment_courses (patient_id, treatment, sittings_planned) values ($1, 'botox', 1)`, [P.id]) ?? ''));
check('records: staff cannot write sittings_done', /permission denied/.test(await fails(`update public.treatment_courses set sittings_done = 5 where id = $1`, [C.id]) ?? ''));
const course = async () => (await db.query(`select status, sittings_done from public.treatment_courses where id = $1`, [C.id])).rows[0];
const visit = async (n) => (await db.query(`insert into public.appointments (source, name, phone, patient_id, course_id, sitting_no, status, start) values ('phone','Record Patient','+919800000001',$1,$2,$3::int,'confirmed', now() + make_interval(days => $3::int, hours => 5)) returning id`, [P.id, C.id, n])).rows[0].id;
const v1 = await visit(1), v2 = await visit(2), v3 = await visit(3);
await db.query(`update public.appointments set status = 'done' where id = $1`, [v1]);
let c = await course();
check('records: first sitting done → in_progress, 1 done', c.status === 'in_progress' && c.sittings_done === 1, JSON.stringify(c));
await db.query(`update public.appointments set status = 'arrived' where id = $1`, [v2]);
c = await course();
check('records: arrived does not count', c.sittings_done === 1, JSON.stringify(c));
await db.query(`update public.appointments set status = 'done' where id = any($1)`, [[v2, v3]]);
c = await course();
check('records: planned count reached → completed', c.status === 'completed' && c.sittings_done === 3, JSON.stringify(c));
await db.query(`update public.appointments set status = 'arrived' where id = $1`, [v3]);
c = await course();
check('records: undoing a sitting → in_progress, 2 done', c.status === 'in_progress' && c.sittings_done === 2, JSON.stringify(c));
await db.query(`update public.treatment_courses set sittings_planned = 2 where id = $1`, [C.id]);
c = await course();
check('records: fewer sittings planned → completed', c.status === 'completed', JSON.stringify(c));
await db.query(`update public.treatment_courses set status = 'stopped', sittings_planned = 4 where id = $1`, [C.id]);
await db.query(`update public.appointments set status = 'done' where id = $1`, [v3]);
c = await course();
check('records: stopped course stays stopped, count still kept', c.status === 'stopped' && c.sittings_done === 3, JSON.stringify(c));
await db.query(`update public.appointments set course_id = null, sitting_no = null where id = $1`, [v3]);
c = await course();
check('records: unlinking a done visit recounts', c.sittings_done === 2, JSON.stringify(c));
check('records: course must belong to the patient', /appointments_course_patient_fkey/.test(await fails(`update public.appointments set patient_id = $1 where id = $2`, [P2.id, v1]) ?? ''));
check('records: course needs a patient', /appointments_course_needs_patient/.test(await fails(`insert into public.appointments (source, name, phone, course_id) values ('phone','No Patient','+919800000009',$1)`, [C.id]) ?? ''));
check('records: sitting needs a course', /appointments_sitting_needs_course/.test(await fails(`insert into public.appointments (source, name, phone, patient_id, sitting_no) values ('phone','No Course','+919800000009',$1, 2)`, [P.id]) ?? ''));
await db.query(`update public.patients set note = 'Prefers evenings', alerts = array['diabetes','pregnancy'] where id = $1`, [P.id]);
r = await db.query(`select actor, action, fields from public.record_events where row_id = $1 order by id`, [P.id]);
check('records: audit has insert + changed field names (no values)', r.rows.length === 2 && r.rows[0].action === 'insert' && r.rows[1].actor === STAFF && JSON.stringify(r.rows[1].fields) === '["alerts","note"]', JSON.stringify(r.rows));
r = await db.query(`select fields from public.record_events where row_id = $1 and action = 'update' order by id`, [C.id]);
check('records: course audit records trigger-driven sittings changes', r.rows.some((x) => x.fields.includes('sittings_done')), JSON.stringify(r.rows));
await as('authenticated', OUTSIDER);
check('records: non-staff sees no patients', (await db.query(`select * from public.patients`)).rows.length === 0);
check('records: non-staff sees no courses', (await db.query(`select * from public.treatment_courses`)).rows.length === 0);
check('records: non-staff cannot add patients', /row-level security/.test(await fails(`insert into public.patients (name, phone) values ('X Y','+919800000004')`) ?? ''));
await as('anon');
check('records: anon cannot read patients', /permission denied/.test(await fails(`select * from public.patients`) ?? ''));
check('records: anon cannot read courses', /permission denied/.test(await fails(`select * from public.treatment_courses`) ?? ''));
await as('service_role');
r = await db.query(`select id from public.patients where phone = '+919800000001' limit 2`);
check('records: booking function can find a patient by phone', r.rows.length === 1);

// ---------------- reminders STOP on patient records (0002) ----------------
const SP = '+919800000011', SQ = '+919800000012', SZ = '+919800000013';
const stopOf = async (phone) => (await db.query(`select (select array_agg(reminders_stopped_at is not null) from public.patients where phone = $1) p, (select array_agg(reminders_stopped_at is not null) from public.appointments where phone = $1) a`, [phone])).rows[0];
const allSet = (x) => (x.p ?? []).every(Boolean) && (x.a ?? []).every(Boolean);
const noneSet = (x) => (x.p ?? []).every((v) => !v) && (x.a ?? []).every((v) => !v);
await as('authenticated', STAFF);
const S1 = (await db.query(`insert into public.patients (name, phone) values ('Stop Record', $1) returning id, reminders_stopped_at`, [SP])).rows[0];
check('records stop: a new number starts with reminders on', S1.reminders_stopped_at === null);
const sv = (await db.query(`insert into public.appointments (source, name, phone, patient_id) values ('phone','Stop Record',$1,$2) returning id`, [SP, S1.id])).rows[0].id;
await db.query(`update public.appointments set reminders_stopped_at = now() where id = $1`, [sv]);
let st = await stopOf(SP);
check('records stop: a STOP on a visit reaches the patient record', allSet(st) && st.p.length === 1, JSON.stringify(st));
r = await db.query(`select fields, actor from public.record_events where row_id = $1 and action = 'update' order by id desc limit 1`, [S1.id]);
check('records stop: the records audit notes it (field name only, who did it)', JSON.stringify(r.rows[0]?.fields) === '["reminders_stopped_at"]' && r.rows[0]?.actor === STAFF, JSON.stringify(r.rows));
const S2 = (await db.query(`insert into public.patients (name, phone) values ('Family Member', $1) returning reminders_stopped_at`, [SP])).rows[0];
check('records stop: a new record on that number starts stopped', S2.reminders_stopped_at !== null);
await new Promise((res) => setTimeout(res, 20));
await db.query(`update public.patients set reminders_stopped_at = null where id = $1`, [S1.id]);
st = await stopOf(SP);
check('records stop: reminders on from the patient page clears every record and visit of the number', noneSet(st) && st.p.length === 2, JSON.stringify(st));
await new Promise((res) => setTimeout(res, 20));
await db.query(`update public.patients set reminders_stopped_at = now() where id = $1`, [S1.id]);
st = await stopOf(SP);
check('records stop: a STOP from the patient page reaches visits and family records', allSet(st), JSON.stringify(st));
const other = (await db.query(`insert into public.patients (name, phone) values ('Unrelated', $1) returning id, reminders_stopped_at`, [SQ])).rows[0];
check('records stop: other numbers are not affected', other.reminders_stopped_at === null);
r = await db.query(`update public.patients set phone = $2 where id = $1 returning reminders_stopped_at`, [S1.id, SQ]);
check("records stop: moving to a known number takes that number's state", r.rows[0]?.reminders_stopped_at === null, JSON.stringify(r.rows));
await db.query(`update public.patients set reminders_stopped_at = now() where id = $1`, [S1.id]);
check('records stop: a STOP reaches a family record on the new number', (await db.query(`select reminders_stopped_at from public.patients where id = $1`, [other.id])).rows[0].reminders_stopped_at !== null);
r = await db.query(`update public.patients set phone = $2 where id = $1 returning reminders_stopped_at`, [S1.id, SZ]);
check("records stop: moving to a number the clinic doesn't know keeps the patient's STOP", r.rows[0]?.reminders_stopped_at !== null, JSON.stringify(r.rows));
r = await db.query(`update public.patients set phone = $2, reminders_stopped_at = null where id = $1 returning reminders_stopped_at`, [S1.id, SP]);
check('records stop: a STOP change in the same edit as the phone wins', r.rows[0]?.reminders_stopped_at === null && noneSet(await stopOf(SP)), JSON.stringify(await stopOf(SP)));
await db.query(`update public.patients set reminders_stopped_at = now() where id = $1`, [S1.id]);
await new Promise((res) => setTimeout(res, 20));
await as('service_role');
await db.query(`insert into public.appointments (status, source, name, phone, reminders_opt_in) values ('requested','website','Family Member',$1,true)`, [SP]);
st = await stopOf(SP);
check('records stop: a website tick does not clear the STOP for the number', allSet(st) && st.a.length === 2, JSON.stringify(st));
await as('authenticated', STAFF);
r = await db.query(`insert into public.patients (name, phone, reminders_opt_in) values ('Ticked Box', $1, true) returning reminders_stopped_at`, [SP]);
check('records stop: a new record with the reminders box ticked starts stopped', r.rows[0]?.reminders_stopped_at != null);
r = await db.query(`insert into public.patients (name, phone, reminders_stopped_at) values ('Explicit Null', $1, null) returning reminders_stopped_at`, [SP]);
check('records stop: a new record cannot clear it, even with an explicit null', r.rows[0]?.reminders_stopped_at != null && allSet(await stopOf(SP)));
await db.exec(`reset role;`);
await db.query(`delete from public.appointments where phone = any($1)`, [[SP, SQ, SZ]]);
await db.query(`delete from public.patients where phone = any($1)`, [[SP, SQ, SZ]]);
await as('service_role');
await db.exec(`reset role;`);
await db.query(`delete from public.patients where id = $1`, [P.id]);
const left = (await db.query(`select (select count(*)::int from public.treatment_courses where patient_id = $1) c, (select count(*)::int from public.appointments where id = any($2)) a, (select count(*)::int from public.record_events where row_id = $1) e`, [P.id, [v1, v2, v3]])).rows[0];
check('records: deleting a patient removes courses and linked visits; audit keeps ids only', left.c === 0 && left.a === 0 && left.e === 2, JSON.stringify(left));

for (const [s, l, i] of out) console.log(s, l, s === 'FAIL' ? `[${i}]` : '');
const failed = out.filter((x) => x[0] === 'FAIL').length;
console.log(`\n${out.length - failed}/${out.length} passed`);
process.exit(failed ? 1 : 0);
