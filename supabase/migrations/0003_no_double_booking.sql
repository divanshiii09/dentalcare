-- Appointment desk (V4): no double booking. Run after 0001_desk.sql and 0002_records.sql.
--
-- Two receptionists confirming the same slot at the same moment must not both succeed. The database
-- refuses a second confirmed / arrived / done appointment that overlaps another for the same dentist.
-- A visit with no dentist yet clashes with every overlapping visit (the clinic's one chair), whoever
-- the dentist. Requested, cancelled and no-show rows don't hold a slot. Back-to-back
-- visits (10:00–10:30 and 10:30–11:00) are fine: the end time is not part of the slot.
-- The API answers 409 "That time was just taken. Pick another time." (Postgres 23P01).

create extension if not exists btree_gist with schema extensions;

-- The slot an appointment holds. Immutable (minutes only, so the time zone never matters), as an
-- exclusion constraint needs.
create function public.desk_slot(start timestamptz, duration_min integer)
returns tstzrange
language sql
immutable
parallel safe
set search_path = ''
as $$
  select tstzrange(start, start + make_interval(mins => duration_min), '[)');
$$;

revoke execute on function public.desk_slot(timestamptz, integer) from public, anon;

alter table public.appointments
  add constraint appointments_no_double_booking
  exclude using gist (
    (coalesce(dentist_id, '')) with =,
    public.desk_slot(start, duration_min) with &&
  )
  where (status in ('confirmed', 'arrived', 'done') and start is not null);

-- The constraint above covers the same dentist (and two with none). An exclusion constraint cannot
-- treat "no dentist" as matching every dentist, so a trigger checks those clashes. A transaction lock
-- makes two simultaneous saves wait for each other, so the second sees the first and fails.
-- SECURITY DEFINER: the check must see every appointment, whoever saves.
create function public.desk_check_slot()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status not in ('confirmed', 'arrived', 'done') or new.start is null then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext('public.appointments slots'));
  if exists (
    select 1
      from public.appointments a
     where a.id <> new.id
       and a.status in ('confirmed', 'arrived', 'done')
       and a.start is not null
       and public.desk_slot(a.start, a.duration_min) && public.desk_slot(new.start, new.duration_min)
       and (new.dentist_id is null or a.dentist_id is null or a.dentist_id = new.dentist_id)
  ) then
    raise exception 'conflicting key value violates exclusion constraint "appointments_no_double_booking"'
      using errcode = 'exclusion_violation';
  end if;
  return new;
end;
$$;

create trigger appointments_check_slot
  before insert or update of status, start, duration_min, dentist_id on public.appointments
  for each row execute function public.desk_check_slot();

revoke execute on function public.desk_check_slot() from public, anon, authenticated;
