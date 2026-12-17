-- Appointment desk (V4): patient records. Patients, treatment courses with sittings, and the link
-- from appointments to both. Contract: src/lib/desk/records.ts. Setup: docs/desk/setup.md.
-- Run after 0001_desk.sql (SQL Editor → paste → Run, or `supabase db push`).
--
-- Privacy (DPDP): structured fields only. No free-text clinical notes, diagnoses or X-rays; medical
-- alerts are a fixed list. Patients and courses are never deleted automatically: they are kept while
-- the patient is active and for at least 3 years after the last visit, and deleted on a verified
-- request after that (docs/desk/setup.md → "Deleting a patient record").

begin;

-- ---------------------------------------------------------------------------------------------
-- Patients
-- ---------------------------------------------------------------------------------------------
create table public.patients (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  name             text not null check (char_length(name) between 2 and 80),
  -- E.164. Family members may share a phone, so it is not unique.
  phone            text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  birth_year       integer check (birth_year between 1900 and 2100),
  sex              text check (sex in ('female', 'male', 'other')),
  lang             text check (lang in ('en', 'hi')),
  -- Safety alerts for the dentist: a subset of a fixed list, never free text.
  alerts           text[] not null default '{}'
                   check (alerts <@ array['diabetes', 'blood_thinners', 'heart_condition', 'high_blood_pressure',
                                          'pregnancy', 'allergy_local_anaesthetic', 'allergy_penicillin']::text[]),
  note             text check (char_length(note) <= 80),
  reminders_opt_in boolean not null default false,
  -- When this mobile number said STOP: no reminders at all. Kept the same on every patient record and
  -- appointment with the number (see "Reminders STOP" below).
  reminders_stopped_at timestamptz,
  -- When the patient agreed to the clinic keeping their record.
  consent_at       timestamptz not null default now()
);

comment on table public.patients is 'Appointment desk: patient records. No clinical notes. Kept ≥ 3 years after the last visit; deleted on verified request (docs/desk/setup.md).';

create index patients_phone_idx on public.patients (phone);
create index patients_updated_idx on public.patients (updated_at desc);

-- ---------------------------------------------------------------------------------------------
-- Treatment courses: one treatment that may take several sittings (root canal in 3 visits).
-- ---------------------------------------------------------------------------------------------
create table public.treatment_courses (
  id               uuid primary key default gen_random_uuid(),
  patient_id       uuid not null references public.patients (id) on delete cascade,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  treatment        text not null check (treatment in ('checkup-cleaning', 'fillings', 'root-canal-treatment',
                   'extraction-wisdom-teeth', 'dental-implants', 'crowns-bridges', 'dentures', 'braces-aligners',
                   'gum-treatment', 'childrens-dentistry', 'teeth-whitening')),
  -- Tooth or area, e.g. "36" or "Upper front".
  area             text check (char_length(area) between 1 and 40),
  sittings_planned integer not null check (sittings_planned between 1 and 12),
  -- Appointments in this course marked done. Kept in step by a trigger on appointments.
  sittings_done    integer not null default 0 check (sittings_done >= 0),
  status           text not null default 'planned' check (status in ('planned', 'in_progress', 'completed', 'stopped')),
  dentist_id       text check (dentist_id ~ '^[a-z0-9-]{1,60}$'),
  -- Lets appointments check that a course belongs to their patient (composite foreign key below).
  constraint treatment_courses_id_patient_key unique (id, patient_id)
);

create index treatment_courses_patient_idx on public.treatment_courses (patient_id, created_at desc);

-- ---------------------------------------------------------------------------------------------
-- Appointments → patient, course, sitting
-- ---------------------------------------------------------------------------------------------
alter table public.appointments
  -- Deleting a patient (on a verified request) deletes their linked appointments too.
  add column patient_id uuid references public.patients (id) on delete cascade,
  add column course_id  uuid,
  add column sitting_no integer check (sitting_no between 1 and 12),
  -- The course must belong to the same patient.
  add constraint appointments_course_patient_fkey foreign key (course_id, patient_id)
    references public.treatment_courses (id, patient_id) on delete set null (course_id),
  add constraint appointments_course_needs_patient check (course_id is null or patient_id is not null),
  add constraint appointments_sitting_needs_course check (sitting_no is null or course_id is not null);

create index appointments_patient_idx on public.appointments (patient_id, start desc);
create index appointments_course_idx on public.appointments (course_id);

-- ---------------------------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------------------------
create trigger patients_touch_updated_at
  before update on public.patients
  for each row execute function public.desk_touch_updated_at();

-- Course status follows the sittings: in_progress from the first sitting done, completed at the
-- planned count, planned again if every done sitting is undone. A stopped course stays stopped.
-- Runs only when sittings_done or sittings_planned changes, so staff can still set a status by hand.
create function public.desk_course_status()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.status <> 'stopped'
     and (new.sittings_done is distinct from old.sittings_done or new.sittings_planned is distinct from old.sittings_planned) then
    new.status := case
      when new.sittings_done >= new.sittings_planned then 'completed'
      when new.sittings_done > 0 then 'in_progress'
      else 'planned'
    end;
  end if;
  return new;
end;
$$;

create trigger treatment_courses_status
  before update on public.treatment_courses
  for each row execute function public.desk_course_status();

-- sittings_done = the course's appointments with status done. Recounted (not incremented) whenever an
-- appointment joins or leaves a course, or becomes or stops being done. SECURITY DEFINER: staff
-- cannot write sittings_done themselves.
create function public.desk_sync_course_sittings()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  ids uuid[];
begin
  if tg_op = 'INSERT' then
    ids := array[new.course_id];
  elsif tg_op = 'DELETE' then
    ids := array[old.course_id];
  else
    if new.course_id is not distinct from old.course_id and new.status is not distinct from old.status then
      return null;
    end if;
    ids := array[old.course_id, new.course_id];
  end if;
  update public.treatment_courses c
     set sittings_done = n.done
    from (
      select x.id, (select count(*)::integer from public.appointments a where a.course_id = x.id and a.status = 'done') as done
      from public.treatment_courses x
      where x.id = any (ids)
    ) n
   where c.id = n.id
     and c.sittings_done is distinct from n.done;
  return null;
end;
$$;

create trigger appointments_sync_course
  after insert or delete or update of status, course_id on public.appointments
  for each row execute function public.desk_sync_course_sittings();

-- Audit for records: who added or changed which fields, and when (field names only, never values).
create table public.record_events (
  id         bigint generated always as identity primary key,
  at         timestamptz not null default now(),
  actor      uuid,
  table_name text not null,
  row_id     uuid not null,
  action     text not null check (action in ('insert', 'update')),
  fields     text[] not null default '{}'
);

create index record_events_row_idx on public.record_events (row_id, at);

create function public.desk_log_record()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed text[];
begin
  if tg_op = 'INSERT' then
    insert into public.record_events (actor, table_name, row_id, action) values (auth.uid(), tg_table_name, new.id, 'insert');
  else
    select coalesce(array_agg(n.key order by n.key), '{}') into changed
      from jsonb_each(to_jsonb(new)) n
     where n.key <> 'updated_at' and n.value is distinct from (to_jsonb(old) -> n.key);
    if cardinality(changed) > 0 then
      insert into public.record_events (actor, table_name, row_id, action, fields)
      values (auth.uid(), tg_table_name, new.id, 'update', changed);
    end if;
  end if;
  return null;
end;
$$;

create trigger patients_log
  after insert or update on public.patients
  for each row execute function public.desk_log_record();

create trigger treatment_courses_log
  after insert or update on public.treatment_courses
  for each row execute function public.desk_log_record();

-- ---------------------------------------------------------------------------------------------
-- Reminders STOP belongs to the mobile number: every appointment and patient record with the same
-- phone has the same reminders_stopped_at.
--  * New rows start with the number's STOP (0001's carry trigger, extended here to patient records),
--    even when the reminders box is ticked: only the front desk clears a STOP.
--  * Setting it on one row (new or changed) applies it to every row with that number. Clearing it
--    (a desk change back to null) does the same; a new row never clears it.
--  * A patient record that moves to another number takes that number's STOP, if the number is known.
-- ---------------------------------------------------------------------------------------------
create or replace function public.desk_carry_reminders_stop()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  known   bigint;
  stopped timestamptz;
begin
  if tg_op = 'UPDATE' then
    -- Patient records only (appointment phones never change). A STOP set in the same change wins.
    if new.phone = old.phone or new.reminders_stopped_at is distinct from old.reminders_stopped_at then
      return new;
    end if;
  elsif new.reminders_stopped_at is not null then
    return new;
  end if;
  select count(*), max(s.stopped) into known, stopped
    from (
      select a.reminders_stopped_at as stopped from public.appointments a where a.phone = new.phone
      union all
      select p.reminders_stopped_at from public.patients p where p.phone = new.phone and p.id <> new.id
    ) s;
  if known > 0 then
    new.reminders_stopped_at := stopped;
  end if;
  return new;
end;
$$;

create trigger patients_carry_reminders_stop
  before insert or update of phone on public.patients
  for each row execute function public.desk_carry_reminders_stop();

-- SECURITY DEFINER: one change reaches every row with the number. Only the top-level change spreads,
-- so the rows it updates don't start the spread again.
create function public.desk_sync_reminders_stop()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if pg_trigger_depth() > 1 then
    return null;
  end if;
  if tg_op = 'UPDATE' and new.reminders_stopped_at is not distinct from old.reminders_stopped_at then
    return null;
  end if;
  if tg_op = 'INSERT' and new.reminders_stopped_at is null then
    return null;  -- a new row never clears a STOP
  end if;
  update public.appointments set reminders_stopped_at = new.reminders_stopped_at
   where phone = new.phone and reminders_stopped_at is distinct from new.reminders_stopped_at;
  update public.patients set reminders_stopped_at = new.reminders_stopped_at
   where phone = new.phone and reminders_stopped_at is distinct from new.reminders_stopped_at;
  return null;
end;
$$;

create trigger appointments_sync_reminders_stop
  after insert or update of reminders_stopped_at on public.appointments
  for each row execute function public.desk_sync_reminders_stop();

create trigger patients_sync_reminders_stop
  after insert or update of reminders_stopped_at on public.patients
  for each row execute function public.desk_sync_reminders_stop();

-- ---------------------------------------------------------------------------------------------
-- Row-level security: staff only, like appointments. No anon access. No deletes from the desk.
-- ---------------------------------------------------------------------------------------------
alter table public.patients enable row level security;
alter table public.treatment_courses enable row level security;
alter table public.record_events enable row level security;

create policy "Staff read patients" on public.patients for select to authenticated using ((select public.is_staff()));
create policy "Staff add patients" on public.patients for insert to authenticated with check ((select public.is_staff()));
create policy "Staff update patients" on public.patients for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Staff read courses" on public.treatment_courses for select to authenticated using ((select public.is_staff()));
create policy "Staff add courses" on public.treatment_courses for insert to authenticated with check ((select public.is_staff()));
create policy "Staff update courses" on public.treatment_courses for update to authenticated
  using ((select public.is_staff())) with check ((select public.is_staff()));

create policy "Staff read the records audit" on public.record_events for select to authenticated using ((select public.is_staff()));

revoke all on public.patients, public.treatment_courses, public.record_events from anon, authenticated;
grant select on public.patients, public.treatment_courses, public.record_events to authenticated;
grant insert (name, phone, birth_year, sex, lang, alerts, note, reminders_opt_in, reminders_stopped_at, consent_at)
  on public.patients to authenticated;
-- PatientPatch: everything in NewPatient; never consent_at.
grant update (name, phone, birth_year, sex, lang, alerts, note, reminders_opt_in, reminders_stopped_at)
  on public.patients to authenticated;
grant insert (patient_id, treatment, area, sittings_planned, dentist_id) on public.treatment_courses to authenticated;
-- CoursePatch; sittings_done is the trigger's alone.
grant update (area, sittings_planned, status, dentist_id) on public.treatment_courses to authenticated;
-- Appointment links (RecordLink).
grant insert (patient_id, course_id, sitting_no) on public.appointments to authenticated;
grant update (patient_id, course_id, sitting_no) on public.appointments to authenticated;

revoke execute on function public.desk_course_status() from public, anon, authenticated;
revoke execute on function public.desk_sync_course_sittings() from public, anon, authenticated;
revoke execute on function public.desk_log_record() from public, anon, authenticated;
revoke execute on function public.desk_carry_reminders_stop() from public, anon, authenticated;
revoke execute on function public.desk_sync_reminders_stop() from public, anon, authenticated;

commit;
