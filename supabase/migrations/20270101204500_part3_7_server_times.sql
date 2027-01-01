-- AP Care Part 3.7: Server-side timestamps for sleep checks, sleep end,
-- visitor sign-in/out, and closing previous-day attendance as "time unknown".
-- Ensures a wrong tablet clock cannot corrupt statutory records.

begin;

alter table public.child_attendance
  add column if not exists signed_out_time_unknown boolean not null default false;

alter table public.staff_attendance
  add column if not exists signed_out_time_unknown boolean not null default false;

create or replace function public.apcare_guard_child_attendance()
returns trigger
language plpgsql
set search_path to 'public'
as $$
declare
  v_sign_out text[] := array['signed_out_at', 'signed_out_by', 'collected_by', 'signed_out_time_unknown'];
begin
  if current_user in ('anon', 'authenticated') then
    if old.signed_out_at is not null
       or (old.signed_in_at::timestamptz at time zone 'Europe/London')::date
          >= (now() at time zone 'Europe/London')::date then
      raise exception 'Use the sign-out screen so the collection check is completed.';
    end if;
    if to_jsonb(new) - v_sign_out <> to_jsonb(old) - v_sign_out then
      raise exception 'Only the sign-out can be added to an earlier sign-in.';
    end if;
    -- Always use server clock and mark earlier-day close-downs as time unknown
    new.signed_out_at := now();
    new.signed_out_by := coalesce(auth.uid(), new.signed_out_by);
    new.signed_out_time_unknown := true;
  end if;
  return new;
end;
$$;

create or replace function public.apcare_stamp_sleep_checks()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  if current_user in ('anon', 'authenticated') then
    new.checked_at := now();
    new.created_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_stamp_sleep_checks on public.sleep_checks;
create trigger apcare_stamp_sleep_checks
  before insert on public.sleep_checks
  for each row execute function public.apcare_stamp_sleep_checks();

create or replace function public.apcare_stamp_sleep_logs()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.started_at := now()::text;
      new.created_at := now();
    elsif tg_op = 'UPDATE' then
      if old.ended_at is null and (new.ended_at is not null or new.is_active is false) then
        new.ended_at := now()::text;
        new.is_active := false;
      end if;
      if new.last_check_at is distinct from old.last_check_at and new.last_check_at is not null then
        new.last_check_at := now()::text;
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_stamp_sleep_logs on public.sleep_logs;
create trigger apcare_stamp_sleep_logs
  before insert or update on public.sleep_logs
  for each row execute function public.apcare_stamp_sleep_logs();

create or replace function public.apcare_stamp_visitor_logs()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.signed_in_at := now();
      new.created_at := now();
    elsif tg_op = 'UPDATE' then
      if old.signed_out_at is null and new.signed_out_at is not null then
        new.signed_out_at := now();
        new.signed_out_by := coalesce(auth.uid(), new.signed_out_by);
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_stamp_visitor_logs on public.visitor_logs;
create trigger apcare_stamp_visitor_logs
  before insert or update on public.visitor_logs
  for each row execute function public.apcare_stamp_visitor_logs();

create or replace function public.apcare_stamp_staff_attendance()
returns trigger
language plpgsql
set search_path to 'public'
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.signed_in_at := now();
      new.created_at := now();
    elsif tg_op = 'UPDATE' then
      if old.signed_out_at is null and new.signed_out_at is not null then
        new.signed_out_at := now();
        if (old.signed_in_at::timestamptz at time zone 'Europe/London')::date
           < (now() at time zone 'Europe/London')::date then
          new.signed_out_time_unknown := true;
        end if;
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_stamp_staff_attendance on public.staff_attendance;
create trigger apcare_stamp_staff_attendance
  before insert or update on public.staff_attendance
  for each row execute function public.apcare_stamp_staff_attendance();

notify pgrst, 'reload schema';

commit;
