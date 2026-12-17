// npm run test:desk — runs supabase/migrations/0001_desk.sql in PGlite (Postgres 17, WASM) with a stub of Supabase's auth
// schema and roles, then checks RLS, grants, triggers, constraints and retention.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';

const sql = readFileSync(process.argv[2] ?? new URL('../migrations/0001_desk.sql', import.meta.url), 'utf8');
const db = new PGlite();
const out = [];
const check = (label, cond, info = '') => out.push([cond ? 'PASS' : 'FAIL', label, info]);
async function fails(q, params) {
  try { await db.query(q, params); return null; } catch (e) { return e.message; }
}

await db.exec(`
  create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
  create schema auth;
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

for (const [s, l, i] of out) console.log(s, l, s === 'FAIL' ? `[${i}]` : '');
const failed = out.filter((x) => x[0] === 'FAIL').length;
console.log(`\n${out.length - failed}/${out.length} passed`);
process.exit(failed ? 1 : 0);
