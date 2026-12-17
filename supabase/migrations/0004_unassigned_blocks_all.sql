-- Appointment desk (V4): a visit with no dentist clashes with every visit. Run after 0003.
--
-- Single-dentist clinic: a confirmed / arrived / done visit with no dentist yet holds the one chair,
-- so it clashes with any overlapping visit, whoever the dentist (the user's decision, 2026-12-17).
-- 0003's exclusion constraint covers the same dentist and two with none; an exclusion constraint
-- cannot treat "no dentist" as matching every dentist, so this trigger checks the rest.
-- Concurrency: a transaction advisory lock makes two simultaneous saves wait for each other, so the
-- second sees the first and fails. Same error as 0003 (23P01), so the API answers the same 409.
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
