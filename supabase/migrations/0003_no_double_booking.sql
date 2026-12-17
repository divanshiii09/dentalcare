-- Appointment desk (V4): no double booking. Run after 0001_desk.sql and 0002_records.sql.
--
-- Two receptionists confirming the same slot at the same moment must not both succeed. The database
-- refuses a second confirmed / arrived / done appointment that overlaps another for the same dentist
-- (or both with no dentist). Requested, cancelled and no-show rows don't hold a slot. Back-to-back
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
