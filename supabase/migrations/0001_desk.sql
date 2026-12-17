-- Appointment desk (V4): staff, appointments, status audit, row-level security, 90-day retention.
-- Contract: src/lib/desk/types.ts. Setup steps: docs/desk/setup.md.
--
-- Run once on the clinic's Supabase project (region ap-south-1, Mumbai):
--   Dashboard → SQL Editor → paste this file → Run   (or `supabase db push` with the CLI).
-- Enable pg_cron FIRST (Dashboard → Integrations → Cron, or Database → Extensions → pg_cron); if you
-- forget, the migration still succeeds and prints a notice. Then run the "Retention schedule" block
-- at the end of this file again.
--
-- Privacy: no medical history and no free-text symptoms. `concern` is the booking form's category key;
-- `note` is a short admin note (≤ 80 characters, never medical details).

begin;

-- ---------------------------------------------------------------------------------------------
-- Staff: one row per person allowed into the desk. `id` is their Supabase Auth user.
-- ---------------------------------------------------------------------------------------------
create table public.staff (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text not null,
  name       text not null check (char_length(name) between 1 and 80),
  role       text not null default 'front_desk' check (role in ('front_desk', 'dentist', 'admin')),
  created_at timestamptz not null default now()
);

comment on table public.staff is 'Appointment desk: people allowed to sign in. Insert a row after inviting the user (docs/desk/setup.md).';

-- ---------------------------------------------------------------------------------------------
-- Appointments: website requests and staff-entered bookings. Columns = Appointment in snake_case.
-- ---------------------------------------------------------------------------------------------
create table public.appointments (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  status           text not null default 'requested'
                   check (status in ('requested', 'confirmed', 'arrived', 'done', 'no_show', 'cancelled')),
  source           text not null check (source in ('website', 'phone', 'whatsapp', 'walk_in')),
  name             text not null check (char_length(name) between 2 and 80),
  -- E.164, e.g. +919876543210
  phone            text not null check (phone ~ '^\+[1-9][0-9]{7,14}$'),
  -- Booking-form category key (src/lib/booking.ts concernKeys). Format check only, so a new key
  -- in the form never breaks saving.
  concern          text check (concern ~ '^[a-z][a-z-]{0,39}$'),
  preferred_day    text check (preferred_day = 'earliest' or preferred_day ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  preferred_time   text check (preferred_time in ('any', 'morning', 'afternoon', 'evening')),
  start            timestamptz,
  duration_min     integer not null default 30 check (duration_min between 5 and 480),
  dentist_id       text check (dentist_id ~ '^[a-z0-9-]{1,60}$'),
  reminders_opt_in boolean not null default false,
  consent_at       timestamptz not null default now(),
  note             text check (char_length(note) <= 80),
  reminder_sent_at timestamptz,
  -- When the patient said STOP (WhatsApp, call or email). Set = send no reminders at all, not even the
  -- 24-hour one. reminders_opt_in is only the optional consent to check-up reminders (recalls).
  -- null = no STOP; clearing it (Undo, or the patient asks again) turns reminders back on.
  reminders_stopped_at timestamptz,
  -- Language for the patient's WhatsApp messages: the website page they booked on, or the desk's choice.
  -- null = not known (the desk writes in English).
  lang             text check (lang in ('en', 'hi')),
  constraint appointments_confirmed_has_start check (status <> 'confirmed' or start is not null)
);

comment on table public.appointments is 'Appointment desk. No medical history. requested/cancelled/no_show rows are deleted 90 days after their last change.';

create index appointments_start_idx on public.appointments (start);
create index appointments_status_idx on public.appointments (status, updated_at);
create index appointments_phone_idx on public.appointments (phone);
create index appointments_created_idx on public.appointments (created_at desc);

-- ---------------------------------------------------------------------------------------------
-- Audit: one row per status change, written by trigger only. actor = the signed-in staff member
-- (null for website requests, which the booking function saves with the service-role key).
-- ---------------------------------------------------------------------------------------------
create table public.appointment_events (
  id             bigint generated always as identity primary key,
  appointment_id uuid not null references public.appointments (id) on delete cascade,
  at             timestamptz not null default now(),
  actor          uuid,
  from_status    text,
  to_status      text not null
);

create index appointment_events_appointment_idx on public.appointment_events (appointment_id, at);

-- updated_at on every change.
create function public.desk_touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger appointments_touch_updated_at
  before update on public.appointments
  for each row execute function public.desk_touch_updated_at();

-- A STOP sticks to the mobile number: a new appointment for a phone whose latest appointment has
-- reminders stopped starts stopped too, unless the patient has just ticked the reminders box again
-- (fresh consent). Covers website requests and staff-entered bookings alike.
create function public.desk_carry_reminders_stop()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.reminders_stopped_at is null and not new.reminders_opt_in then
    new.reminders_stopped_at := (
      select a.reminders_stopped_at
      from public.appointments a
      where a.phone = new.phone
      order by a.updated_at desc, a.reminders_stopped_at desc nulls last  -- a tie keeps the STOP
      limit 1
    );
  end if;
  return new;
end;
$$;

create trigger appointments_carry_reminders_stop
  before insert on public.appointments
  for each row execute function public.desk_carry_reminders_stop();

-- Status audit. SECURITY DEFINER so it can write events, which no client may insert directly.
create function public.desk_log_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.appointment_events (appointment_id, actor, from_status, to_status)
    values (new.id, auth.uid(), null, new.status);
  elsif new.status is distinct from old.status then
    insert into public.appointment_events (appointment_id, actor, from_status, to_status)
    values (new.id, auth.uid(), old.status, new.status);
  end if;
  return null;
end;
$$;

create trigger appointments_log_status
  after insert or update of status on public.appointments
  for each row execute function public.desk_log_status();

-- ---------------------------------------------------------------------------------------------
-- Row-level security. Only people with a staff row may read, add or change appointments and read
-- the audit. Staff read their own staff row. No anonymous access. No deletes (retention only).
-- ---------------------------------------------------------------------------------------------
create function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.staff where id = auth.uid());
$$;

alter table public.staff enable row level security;
alter table public.appointments enable row level security;
alter table public.appointment_events enable row level security;

create policy "Staff read their own row"
  on public.staff for select to authenticated
  using (id = (select auth.uid()));

create policy "Staff read appointments"
  on public.appointments for select to authenticated
  using ((select public.is_staff()));

create policy "Staff add appointments"
  on public.appointments for insert to authenticated
  with check ((select public.is_staff()));

create policy "Staff update appointments"
  on public.appointments for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Staff read the audit"
  on public.appointment_events for select to authenticated
  using ((select public.is_staff()));

-- Table privileges on top of RLS (Supabase grants everything to anon/authenticated by default).
revoke all on public.staff, public.appointments, public.appointment_events from anon, authenticated;
grant select on public.staff to authenticated;
grant select on public.appointments to authenticated;
grant insert (status, source, name, phone, concern, preferred_day, preferred_time, start, duration_min,
              dentist_id, reminders_opt_in, consent_at, note, lang)
  on public.appointments to authenticated;
-- Exactly the fields of AppointmentPatch: staff cannot rewrite name, phone, source or consent_at.
-- reminders_opt_in: consent to check-up reminders given (or withdrawn) at the desk.
-- reminders_stopped_at: the patient said STOP (null again = Undo / reminders back on).
-- lang: the language the desk writes to the patient in.
grant update (status, start, duration_min, dentist_id, note, reminder_sent_at, reminders_opt_in,
              reminders_stopped_at, lang)
  on public.appointments to authenticated;
grant select on public.appointment_events to authenticated;

revoke execute on function public.is_staff() from public, anon;
grant execute on function public.is_staff() to authenticated;
revoke execute on function public.desk_touch_updated_at() from public, anon, authenticated;
revoke execute on function public.desk_carry_reminders_stop() from public, anon, authenticated;
revoke execute on function public.desk_log_status() from public, anon, authenticated;

-- ---------------------------------------------------------------------------------------------
-- Retention: requests that never became a visit are deleted 90 days after their last change.
-- (Confirmed / arrived / done rows are clinical-visit records and stay.)
-- ---------------------------------------------------------------------------------------------
create function public.desk_retention()
returns integer
language sql
security definer
set search_path = ''
as $$
  with gone as (
    delete from public.appointments
    where status in ('requested', 'cancelled', 'no_show')
      and updated_at < now() - interval '90 days'
    returning 1
  )
  select count(*)::integer from gone;
$$;

revoke execute on function public.desk_retention() from public, anon, authenticated;

commit;

-- ---------------------------------------------------------------------------------------------
-- Retention schedule: every day at 02:00 IST (= 20:30 UTC; pg_cron runs in UTC).
-- Safe to run again: cron.schedule() replaces a job with the same name.
-- ---------------------------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('desk-retention', '30 20 * * *', 'select public.desk_retention()');
  else
    raise notice 'pg_cron is not enabled: enable it (Integrations → Cron), then run this block again. See docs/desk/setup.md.';
  end if;
end;
$$;
