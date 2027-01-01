-- AP Care: urgent access fixes (version 6)
-- 1. Turn off public sign-ups in Supabase (Authentication settings).
-- 2. Take a backup. Run this on a test project first. A project that holds only invented data
--    can be the test project.
-- 3. Run this whole file while nobody is using the app. The result should be "Version 6 applied. Self-test passed."
-- 4. Run ap-care-database-check.sql. It should show no FAIL.
--
-- Everything is one transaction. Before saving, it tries the everyday actions on your own tables
-- and undoes them (section 11). If anything fails, nothing is changed and the message says why.
-- It is safe to run more than once, and over version 4 or 5.
-- The parent page needs the new app files. Until they are live, it says "No child linked yet".
-- New accounts start with no access: set role and setting_id on each profile in the dashboard.

begin;

-- 0. STOP IF ANYONE WOULD BE LOCKED OUT ------------------------------------------------
do $$
declare v_accounts text;
begin
  select string_agg(coalesce(nullif(email, ''), id::text) || ' (' || coalesce(role::text, 'no role') || ')', ', ')
  into v_accounts
  from public.profiles
  where setting_id is not null
    and coalesce(role::text, '') not in
      ('site_owner', 'setting_manager_dsl', 'manager', 'floor_practitioner', 'parent', 'guardian', 'candidate');
  if v_accounts is not null then
    raise exception 'Stopped. Nothing was changed. Give these accounts a role first: %', v_accounts;
  end if;
end $$;

-- The app and older policies use these two roles, but the export did not show that they exist.
alter type public.user_role add value if not exists 'manager';
alter type public.user_role add value if not exists 'parent';

-- 1. WHO COUNTS AS STAFF --------------------------------------------------------------
-- A missing or unknown role gets no access. (apcare_user_role() treats a missing role as staff.)
create or replace function public.apcare_is_staff()
returns boolean language sql stable security definer set search_path to 'public'
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and setting_id is not null
      and role::text in ('site_owner', 'setting_manager_dsl', 'manager', 'floor_practitioner')
  );
$$;

create or replace function public.apcare_is_manager()
returns boolean language sql stable security definer set search_path to 'public'
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and setting_id is not null
      and role::text in ('site_owner', 'setting_manager_dsl', 'manager')
  );
$$;

create or replace function public.apcare_is_dsl()
returns boolean language sql stable security definer set search_path to 'public'
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and setting_id is not null
      and role::text in ('site_owner', 'setting_manager_dsl')
  );
$$;

-- These two older helpers had no fixed search path
alter function public.current_user_role() set search_path to 'public';
alter function public.current_user_setting() set search_path to 'public';

-- 2. USERS CANNOT CHANGE THEIR OWN ROLE OR NURSERY ------------------------------------
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name) on public.profiles to authenticated;

-- 3. NEW SIGN-UPS CANNOT CHOOSE THEIR ROLE --------------------------------------------
create or replace function public.handle_new_auth_user()
returns trigger language plpgsql security definer set search_path to 'public'
as $$
begin
  -- Role and nursery are assigned by an administrator, never from sign-up data.
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, 'user@apcare.local'), '@', 1)),
    coalesce(new.email, ''),
    'guardian'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
drop function if exists public.handle_new_named_user();

-- 4. NURSERY AND ROLE LIMITS ON EVERY TABLE -------------------------------------------
-- RESTRICTIVE policies apply on top of the existing ones, so older, looser policies
-- can no longer widen access. "(select ...)" makes Postgres check the user once per query,
-- not once per row.
do $$
declare t text;
begin
  foreach t in array array[
    'absence_follow_ups', 'accident_reports', 'activity_completions', 'audit_logs', 'bank_shifts', 'child_attendance', 'children', 'custom_activities', 'daily_logs', 'extra_session_requests', 'eypp_records', 'ilp_plans', 'ilp_reviews', 'invoices', 'medication_consents', 'medication_logs', 'one_page_profiles', 'provision_records', 'roll_calls', 'rooms', 'safeguarding_records', 'scr_entries', 'senco_cycles', 'setting_frameworks', 'sleep_checks', 'sleep_logs', 'staff_attendance', 'two_year_checks', 'visitor_logs'
  ] loop
    execute format('drop policy if exists apcare_limit on public.%I', t);
    execute format(
      'create policy apcare_limit on public.%I as restrictive for all to public
         using ((select public.apcare_is_staff()) and setting_id = (select public.apcare_setting_id()))
         with check ((select public.apcare_is_staff()) and setting_id = (select public.apcare_setting_id()))', t);
  end loop;

  -- Tables a parent may also use, for their linked children only
  foreach t in array array['child_observations', 'messages'] loop
    execute format('drop policy if exists apcare_limit on public.%I', t);
    execute format('drop policy if exists apcare_limit_update on public.%I', t);
    execute format(
      'create policy apcare_limit on public.%1$I as restrictive for all to public
         using (setting_id = (select public.apcare_setting_id())
           and ((select public.apcare_is_staff())
             or ((select public.apcare_is_parent()) and public.apcare_parent_can_access_child(child_id))))
         with check (setting_id = (select public.apcare_setting_id())
           and ((select public.apcare_is_staff())
             or ((select public.apcare_is_parent()) and public.apcare_parent_can_access_child(child_id))))', t);
    execute format(
      'create policy apcare_limit_update on public.%I as restrictive for update to public
         using ((select public.apcare_is_staff())) with check ((select public.apcare_is_staff()))', t);
  end loop;
end $$;

-- The parent page is filled by get_parent_portal() in section 9. Reading the tables directly would
-- also give a parent the other parent's address and phone number, staff-only notes, and the reason
-- a child was released without a PIN. So children and attendance are staff only (above), and a
-- parent can read only the observations they wrote.
drop policy if exists apcare_limit_read on public.child_observations;
create policy apcare_limit_read on public.child_observations as restrictive for select to public
  using ((select public.apcare_is_staff()) or created_by = (select auth.uid()));

-- Parents can add Home Voice notes and messages as themselves
drop policy if exists apcare_limit_insert on public.child_observations;
create policy apcare_limit_insert on public.child_observations as restrictive for insert to public
  with check (created_by = (select auth.uid()) and ((select public.apcare_is_staff()) or source_type = 'parent'));
drop policy if exists apcare_limit_insert on public.messages;
create policy apcare_limit_insert on public.messages as restrictive for insert to public
  with check (sender_id = (select auth.uid()));

drop policy if exists apcare_limit on public.roll_call_entries;
create policy apcare_limit on public.roll_call_entries as restrictive for all to public
  using ((select public.apcare_is_staff()) and exists (
    select 1 from public.roll_calls rc
    where rc.id = roll_call_id and rc.setting_id = (select public.apcare_setting_id())))
  with check ((select public.apcare_is_staff()) and exists (
    select 1 from public.roll_calls rc
    where rc.id = roll_call_id and rc.setting_id = (select public.apcare_setting_id())));

-- Existing policies already keep these three from practitioners. These make sure a looser
-- policy added later cannot open them up.
drop policy if exists apcare_limit_dsl on public.safeguarding_records;
create policy apcare_limit_dsl on public.safeguarding_records as restrictive for all to public
  using ((select public.apcare_is_dsl())) with check ((select public.apcare_is_dsl()));
drop policy if exists apcare_limit_dsl on public.audit_logs;
create policy apcare_limit_dsl on public.audit_logs as restrictive for select to public
  using ((select public.apcare_is_dsl()));
drop policy if exists apcare_limit_manager on public.scr_entries;
create policy apcare_limit_manager on public.scr_entries as restrictive for all to public
  using ((select public.apcare_is_manager())) with check ((select public.apcare_is_manager()));

drop policy if exists apcare_limit on public.parent_child_links;
create policy apcare_limit on public.parent_child_links as restrictive for all to public
  using (setting_id = (select public.apcare_setting_id())
    and ((select public.apcare_is_staff()) or parent_user_id = (select auth.uid())))
  with check ((select public.apcare_is_manager()) and setting_id = (select public.apcare_setting_id()));

drop policy if exists apcare_limit on public.settings;
create policy apcare_limit on public.settings as restrictive for all to public
  using (id = (select public.apcare_setting_id()))
  with check ((select public.apcare_is_manager()) and id = (select public.apcare_setting_id()));

-- "Save settings" and "Add room" are manager actions. Until now only a site owner could save
-- settings: a DSL's changes were silently ignored.
drop policy if exists apcare_manager_update on public.settings;
create policy apcare_manager_update on public.settings for update to authenticated
  using ((select public.apcare_is_manager()) and id = (select public.apcare_setting_id()))
  with check ((select public.apcare_is_manager()) and id = (select public.apcare_setting_id()));
drop policy if exists apcare_limit_update on public.settings;
create policy apcare_limit_update on public.settings as restrictive for update to public
  using ((select public.apcare_is_manager()));
drop policy if exists apcare_limit_insert on public.rooms;
create policy apcare_limit_insert on public.rooms as restrictive for insert to public
  with check ((select public.apcare_is_manager()));
drop policy if exists apcare_limit_update on public.rooms;
create policy apcare_limit_update on public.rooms as restrictive for update to public
  using ((select public.apcare_is_manager()));

drop policy if exists apcare_limit on public.profiles;
create policy apcare_limit on public.profiles as restrictive for all to public
  using (id = (select auth.uid()) or ((select public.apcare_is_staff()) and setting_id = (select public.apcare_setting_id())));

-- 5. NO DELETING OR REWRITING RECORDS --------------------------------------------------
-- The app never deletes rows. Voiding and doses go through the functions below.
do $$
declare t text;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('revoke delete, truncate, references, trigger on public.%I from anon, authenticated', t);
  end loop;
end $$;
revoke insert, update on public.medication_logs from anon, authenticated;
revoke update on public.medication_consents from anon, authenticated;
revoke update on public.audit_logs from anon, authenticated;
-- The app never edits these. Without this, any staff account could rewrite them with no trace.
revoke update on public.accident_reports, public.child_observations, public.messages, public.sleep_checks
  from anon, authenticated;
revoke insert on public.settings from anon, authenticated;

-- 6. AUDIT ENTRIES CARRY THE REAL USER -------------------------------------------------
create or replace function public.apcare_stamp_audit_log()
returns trigger language plpgsql set search_path to 'public'
as $$
begin
  if current_user in ('anon', 'authenticated') then
    select coalesce(full_name, email, 'Staff') into new.actor_name
    from public.profiles where id = auth.uid();
    new.created_at := now();
  end if;
  return new;
end;
$$;
drop trigger if exists apcare_stamp_audit_log on public.audit_logs;
create trigger apcare_stamp_audit_log before insert on public.audit_logs
  for each row execute function public.apcare_stamp_audit_log();

-- 7. ATTENDANCE: A CHILD CAN ONLY BE SIGNED OUT THROUGH THE PIN CHECK -------------------
-- Direct updates are refused, except closing a sign-in left open from an earlier day.
create or replace function public.apcare_guard_child_attendance()
returns trigger language plpgsql set search_path to 'public'
as $$
declare v_sign_out text[] := array['signed_out_at', 'signed_out_by', 'collected_by'];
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
  end if;
  return new;
end;
$$;
drop trigger if exists apcare_guard_child_attendance on public.child_attendance;
create trigger apcare_guard_child_attendance before update on public.child_attendance
  for each row execute function public.apcare_guard_child_attendance();

-- Staff attendance shows that ratios were met, so a saved sign-in cannot be changed. The first
-- sign-out is kept, and is timed by the server.
create or replace function public.apcare_guard_staff_attendance()
returns trigger language plpgsql set search_path to 'public'
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if to_jsonb(new) - 'signed_out_at' <> to_jsonb(old) - 'signed_out_at' then
      raise exception 'A saved staff sign-in cannot be changed.';
    end if;
    if old.signed_out_at is not null then
      new.signed_out_at := old.signed_out_at;
    elsif new.signed_out_at is not null then
      new.signed_out_at := now();
    end if;
  end if;
  return new;
end;
$$;
drop trigger if exists apcare_guard_staff_attendance on public.staff_attendance;
create trigger apcare_guard_staff_attendance before update on public.staff_attendance
  for each row execute function public.apcare_guard_staff_attendance();

-- One open sign-in per person per day, timed by the server. Two quick taps saved two rows,
-- so one adult counted as two in the ratio.
create or replace function public.apcare_guard_sign_in()
returns trigger language plpgsql set search_path to 'public'
as $$
declare
  v_person text := to_jsonb(new) ->> tg_argv[0];
  v_open boolean;
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext('sign-in:' || v_person));
  execute format(
    'select exists (select 1 from public.%I
       where %I::text = $1 and signed_out_at is null
         and (signed_in_at::timestamptz at time zone ''Europe/London'')::date
             = (now() at time zone ''Europe/London'')::date)', tg_table_name, tg_argv[0])
  into v_open using v_person;
  if v_open then
    raise exception 'Already signed in today. Press Sync to refresh the list.';
  end if;
  new.signed_in_at := now();
  return new;
end;
$$;
drop trigger if exists apcare_guard_sign_in on public.child_attendance;
create trigger apcare_guard_sign_in before insert on public.child_attendance
  for each row execute function public.apcare_guard_sign_in('child_id');
drop trigger if exists apcare_guard_sign_in on public.staff_attendance;
create trigger apcare_guard_sign_in before insert on public.staff_attendance
  for each row execute function public.apcare_guard_sign_in('staff_id');

-- Archiving a child is a manager action on screen. Now it is in the database too.
create or replace function public.apcare_guard_archive()
returns trigger language plpgsql set search_path to 'public'
as $$
begin
  if current_user in ('anon', 'authenticated')
     and new.archived is distinct from old.archived
     and not public.apcare_is_manager() then
    raise exception 'Only a manager or DSL can archive or restore a child.';
  end if;
  return new;
end;
$$;
drop trigger if exists apcare_guard_archive on public.children;
create trigger apcare_guard_archive before update on public.children
  for each row execute function public.apcare_guard_archive();

-- 8. COLLECTION PINS --------------------------------------------------------------------
set local search_path to public, extensions;
-- Keep a secure version of any PIN that exists only as readable text, then erase the text.
-- 0000 and 1234 are likely to be defaults, not a family's choice, so a manager must set those again.
insert into public.child_collection_pins (child_id, setting_id, pin_hash, failed_attempts, locked_until, updated_at)
select c.id, c.setting_id,
       crypt(coalesce(c.collection_pin, c.pickup_pin)::text, gen_salt('bf')), 0, null, now()
from public.children c
where coalesce(c.collection_pin, c.pickup_pin)::text ~ '^[0-9]{4}$'
  and coalesce(c.collection_pin, c.pickup_pin)::text not in ('0000', '1234')
on conflict (child_id) do nothing;

alter table public.children alter column pickup_pin drop not null, alter column pickup_pin drop default,
  alter column collection_pin drop not null, alter column collection_pin drop default;
update public.children set pickup_pin = null, collection_pin = null
where pickup_pin is not null or collection_pin is not null;

create or replace function public.set_child_collection_pin(p_child_id uuid, p_pin text)
returns void language plpgsql security definer set search_path to 'public', 'extensions'
as $$
declare
  v_child public.children%rowtype;
  v_actor text;
begin
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    raise exception 'Collection PIN must be exactly 4 digits.';
  end if;

  select * into v_child from public.children
  where id = p_child_id and setting_id = public.apcare_setting_id();

  if not found or not (public.apcare_is_manager()
      or (public.apcare_is_parent() and public.apcare_parent_can_access_child(p_child_id))) then
    raise exception 'Only a manager, DSL or linked parent can change this collection PIN.';
  end if;

  insert into public.child_collection_pins (child_id, setting_id, pin_hash, failed_attempts, locked_until, updated_at)
  values (p_child_id, v_child.setting_id, crypt(p_pin, gen_salt('bf')), 0, null, now())
  on conflict (child_id) do update
  set pin_hash = excluded.pin_hash, failed_attempts = 0, locked_until = null, updated_at = now();

  select coalesce(full_name, 'User') into v_actor from public.profiles where id = auth.uid();
  insert into public.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (v_child.setting_id, coalesce(v_actor, 'User'), 'Security',
    format('Changed collection PIN for %s %s', v_child.first_name, v_child.last_name),
    'EYFS 2026 para 3.89',
    encode(digest(p_child_id::text || now()::text, 'sha256'), 'hex'));
end;
$$;

-- 9. SIGN-OUT, DOSES AND SLEEP: STAFF ONLY, AND THE PIN LOCKOUT NOW WORKS --------------
CREATE OR REPLACE FUNCTION public.sign_out_child_safe(p_attendance_id uuid, p_child_id uuid, p_collector_name text, p_pin text DEFAULT NULL::text, p_override boolean DEFAULT false, p_override_reason text DEFAULT NULL::text, p_photo_id_checked boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare
  v_setting_id uuid := public.apcare_setting_id();
  v_role text := lower(coalesce(public.apcare_user_role(), ''));
  v_actor_name text;
  v_child public.children%rowtype;
  v_att public.child_attendance%rowtype;
  v_collector text := btrim(coalesce(p_collector_name, ''));
  v_is_authorised boolean := false;
  v_pin_res jsonb;
  v_needs_override boolean := false;
  v_now timestamptz := now();
begin
  if not public.apcare_is_staff() then
    raise exception 'Only nursery staff can sign a child out.';
  end if;

  if v_collector = '' then
    raise exception 'Please select or enter a collector name.';
  end if;

  select * into v_child
  from public.children
  where id = p_child_id and setting_id = v_setting_id;

  if not found then
    raise exception 'Child not found in current setting.';
  end if;

  select * into v_att
  from public.child_attendance
  where id = p_attendance_id
    and child_id = p_child_id
    and setting_id = v_setting_id
    and signed_out_at is null;

  if not found then
    raise exception 'No open sign-in record found for this child.';
  end if;

  -- Check if collector matches authorised_collectors array or guardian_name (case-insensitive)
  if lower(v_collector) = lower(btrim(coalesce(v_child.guardian_name, ''))) and btrim(coalesce(v_child.guardian_name, '')) <> '' then
    v_is_authorised := true;
  elsif exists (
    select 1
    from jsonb_array_elements_text(coalesce(v_child.authorised_collectors, '[]'::jsonb)) as elem
    where lower(btrim(elem)) = lower(v_collector)
  ) then
    v_is_authorised := true;
  end if;

  v_needs_override := coalesce(p_override, false) or (not v_is_authorised);

  if v_needs_override then
    if v_role not in ('site_owner', 'setting_manager_dsl', 'manager') then
      raise exception 'Manager or DSL role is required to release without PIN or to an unauthorised collector.';
    end if;
    if length(btrim(coalesce(p_override_reason, ''))) < 10 then
      raise exception 'Override reason must be at least 10 characters.';
    end if;
    if (not v_is_authorised) and (not coalesce(p_photo_id_checked, false)) then
      raise exception 'Photo ID check must be confirmed before releasing to someone not on the authorised list.';
    end if;
  else
    v_pin_res := public.verify_child_collection_pin(p_child_id, p_pin);
    if not coalesce((v_pin_res->>'ok')::boolean, false) then
      -- Returned as a 400 response, not raised: raising would undo the failed-attempt count,
      -- so the 5-attempt lockout would never trigger.
      perform set_config('response.status', '400', true);
      return jsonb_build_object('code', 'P0001',
        'message', coalesce(v_pin_res->>'reason', 'Incorrect 4-digit Collection PIN.'));
    end if;
  end if;

  update public.child_attendance
  set signed_out_at = v_now,
      signed_out_by = auth.uid(),
      collected_by = v_collector,
      override_used = v_needs_override,
      override_reason = case when v_needs_override then btrim(p_override_reason) else null end,
      photo_id_checked = coalesce(p_photo_id_checked, false),
      dsl_alerted = (not v_is_authorised) or coalesce(p_override, false)
  where id = p_attendance_id
  returning * into v_att;

  select coalesce(full_name, 'Staff') into v_actor_name
  from public.profiles where id = auth.uid();

  insert into public.audit_logs (
    setting_id, actor_name, category, action_description, legal_basis, integrity_hash
  ) values (
    v_setting_id,
    coalesce(v_actor_name, 'Staff'),
    case when not v_is_authorised then 'Safeguarding / Collection Override' else 'Attendance' end,
    case
      when not v_is_authorised then
        format('DSL ALERT: Released %s %s to UNAUTHORISED collector "%s" (Photo ID checked: %s). Reason: %s',
          v_child.first_name, v_child.last_name, v_collector, coalesce(p_photo_id_checked, false), btrim(p_override_reason))
      when v_needs_override then
        format('Released %s %s WITHOUT PIN to %s. Reason: %s',
          v_child.first_name, v_child.last_name, v_collector, btrim(p_override_reason))
      else
        format('Signed out %s %s to %s (PIN verified)', v_child.first_name, v_child.last_name, v_collector)
    end,
    'EYFS 2026 para 3.89',
    encode(digest(v_att.id::text || v_now::text, 'sha256'), 'hex')
  );

  return to_jsonb(v_att);
end;
$function$;

CREATE OR REPLACE FUNCTION public.record_medication_dose_safe(p_consent_id uuid, p_dose_amount numeric, p_dose_unit text, p_witnessed_by text DEFAULT NULL::text, p_parent_informed_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare
  v_setting_id uuid := public.apcare_setting_id();
  v_consent public.medication_consents%rowtype;
  v_child public.children%rowtype;
  v_actor_name text;
  v_last_dose_at timestamptz;
  v_doses_24h integer := 0;
  v_now timestamptz := now();
  v_log public.medication_logs%rowtype;
  v_today_uk date := (now() at time zone 'Europe/London')::date;
begin
  if not public.apcare_is_staff() then
    raise exception 'Only nursery staff can record a dose.';
  end if;

  if p_dose_amount is null or p_dose_amount <= 0 then
    raise exception 'Dose amount must be greater than zero.';
  end if;

  select * into v_consent
  from public.medication_consents
  where id = p_consent_id and setting_id = v_setting_id
  for update; -- stops two tablets recording the same dose at once

  if not found then
    raise exception 'Medication consent not found.';
  end if;

  if v_consent.voided_at is not null then
    raise exception 'This medication consent has been voided and cannot be used.';
  end if;

  if v_consent.valid_from is not null and btrim(v_consent.valid_from) <> '' and v_consent.valid_from::date > v_today_uk then
    raise exception 'This medication consent is not valid until %.', v_consent.valid_from;
  end if;

  if v_consent.valid_to is not null and btrim(v_consent.valid_to) <> '' and v_consent.valid_to::date < v_today_uk then
    raise exception 'This medication consent expired on %.', v_consent.valid_to;
  end if;

  if v_consent.created_at is not null and v_now < v_consent.created_at then
    raise exception 'A dose cannot be recorded before the consent was logged.';
  end if;

  if v_consent.dose_unit is not null and lower(btrim(v_consent.dose_unit)) <> lower(btrim(coalesce(p_dose_unit, ''))) then
    raise exception 'Dose unit must match parent consent (%).', v_consent.dose_unit;
  end if;

  if v_consent.dose_amount is not null and p_dose_amount > v_consent.dose_amount then
    raise exception 'Dose is more than the parent authorised (% %). Check the consent.', v_consent.dose_amount, coalesce(v_consent.dose_unit, '');
  end if;

  -- The child must be signed in today
  if not exists (
    select 1 from public.child_attendance ca
    where ca.child_id::text = v_consent.child_id::text
      and ca.setting_id = v_setting_id
      and ca.signed_out_at is null
      and (ca.signed_in_at::timestamptz at time zone 'Europe/London')::date = v_today_uk
  ) then
    raise exception 'This child is not signed in today. Check the register before recording a dose.';
  end if;

  -- Enforce minimum interval (ignoring voided doses)
  if v_consent.min_interval_hours is not null and v_consent.min_interval_hours > 0 then
    select max(created_at) into v_last_dose_at
    from public.medication_logs
    where setting_id = v_setting_id
      and consent_id = p_consent_id::text
      and voided_at is null;

    if v_last_dose_at is not null
       and v_now < v_last_dose_at + (v_consent.min_interval_hours * interval '1 hour') then
      raise exception 'Blocked: minimum interval of % hours has not elapsed since last dose at %.',
        v_consent.min_interval_hours,
        to_char(v_last_dose_at at time zone 'Europe/London', 'HH24:MI');
    end if;
  end if;

  -- Enforce max doses per 24 hours (ignoring voided doses)
  if v_consent.max_doses_per_24h is not null and v_consent.max_doses_per_24h > 0 then
    select count(*) into v_doses_24h
    from public.medication_logs
    where setting_id = v_setting_id
      and consent_id = p_consent_id::text
      and voided_at is null
      and created_at >= v_now - interval '24 hours';

    if v_doses_24h >= v_consent.max_doses_per_24h then
      raise exception 'Blocked: maximum of % doses in 24 hours already reached.', v_consent.max_doses_per_24h;
    end if;
  end if;

  select * into v_child
  from public.children
  where id::text = v_consent.child_id::text and setting_id = v_setting_id;

  select coalesce(full_name, 'Staff') into v_actor_name
  from public.profiles where id = auth.uid();

  insert into public.medication_logs (
    setting_id, child_id, child_label, consent_id,
    medication_name, medicine_name, dosage, dose_given,
    dose_amount, dose_unit, time_given, administered_by,
    witnessed_by, parent_informed_at, created_at
  ) values (
    v_setting_id, v_child.id,
    coalesce(v_child.first_name || ' ' || v_child.last_name, 'Child'),
    p_consent_id::text,
    v_consent.medicine_name, v_consent.medicine_name,
    p_dose_amount::text || ' ' || btrim(p_dose_unit),
    p_dose_amount::text || ' ' || btrim(p_dose_unit),
    p_dose_amount, btrim(p_dose_unit),
    v_now::text, coalesce(v_actor_name, 'Staff'),
    nullif(btrim(coalesce(p_witnessed_by, '')), ''),
    case when p_parent_informed_at is not null then p_parent_informed_at::text else null end,
    v_now
  )
  returning * into v_log;

  -- Written in the same transaction: if this fails, the dose insert rolls back
  insert into public.audit_logs (
    setting_id, actor_name, category, action_description, legal_basis, integrity_hash
  ) values (
    v_setting_id,
    coalesce(v_actor_name, 'Staff'),
    'Medication',
    format('Administered %s %s of %s to %s', p_dose_amount, btrim(p_dose_unit), v_consent.medicine_name, v_log.child_label),
    'EYFS 2026 para 3.61-3.62',
    encode(digest(v_log.id::text || v_now::text, 'sha256'), 'hex')
  );

  return to_jsonb(v_log);
end;
$function$;

CREATE OR REPLACE FUNCTION public.start_sleep_session_safe(p_child_id uuid, p_cot_identifier text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
declare
  v_setting_id uuid := public.apcare_setting_id();
  v_cot text := btrim(coalesce(p_cot_identifier, ''));
  v_child public.children%rowtype;
  v_actor_name text;
  v_interval integer := 10;
  v_now timestamptz := now();
  v_sleep public.sleep_logs%rowtype;
begin
  if not public.apcare_is_staff() then
    raise exception 'Only nursery staff can start a sleep session.';
  end if;

  if v_cot = '' then
    raise exception 'Please enter a cot or sleep mat identifier (e.g. Cot 1).';
  end if;

  select * into v_child
  from public.children
  where id = p_child_id and setting_id = v_setting_id;

  if not found then
    raise exception 'Child not found in current setting.';
  end if;

  if not exists (
    select 1 from public.child_attendance
    where child_id = p_child_id
      and setting_id = v_setting_id
      and signed_out_at is null
      and (signed_in_at::timestamptz at time zone 'Europe/London')::date = (now() at time zone 'Europe/London')::date
  ) then
    raise exception '% % is not signed in today. Check the register before starting a sleep session.',
      v_child.first_name, v_child.last_name;
  end if;

  -- Two tablets cannot start the same sleep, or use the same cot, at once
  perform pg_advisory_xact_lock(hashtext('sleep:' || v_setting_id::text));

  if exists (
    select 1 from public.sleep_logs
    where child_id = p_child_id
      and setting_id = v_setting_id
      and is_active = true
      and ended_at is null
  ) then
    raise exception '% % already has an active sleep session.', v_child.first_name, v_child.last_name;
  end if;

  if exists (
    select 1 from public.sleep_logs
    where setting_id = v_setting_id
      and is_active = true
      and ended_at is null
      and lower(btrim(cot_identifier)) = lower(v_cot)
  ) then
    raise exception '% is already occupied by another sleeping child.', v_cot;
  end if;

  select coalesce(sleep_check_interval_minutes, 10) into v_interval
  from public.settings
  where id = v_setting_id;

  select coalesce(full_name, 'Staff') into v_actor_name
  from public.profiles where id = auth.uid();

  insert into public.sleep_logs (
    setting_id,
    child_id,
    child_label,
    cot_identifier,
    sleep_position,
    last_check_summary,
    is_active,
    started_at,
    last_check_at,
    staff_name,
    policy_interval_minutes
  ) values (
    v_setting_id,
    p_child_id,
    v_child.first_name || ' ' || v_child.last_name,
    v_cot,
    'On back (Clear cot)',
    'Session started',
    true,
    v_now::text,
    v_now::text,
    coalesce(v_actor_name, 'Staff'),
    coalesce(v_interval, 10)
  )
  returning * into v_sleep;

  insert into public.audit_logs (
    setting_id, actor_name, category, action_description, legal_basis, integrity_hash
  ) values (
    v_setting_id, coalesce(v_actor_name, 'Staff'), 'Safer Sleep',
    format('Started sleep session for %s (%s)', v_sleep.child_label, v_cot),
    'EYFS 2026 para 3.86',
    encode(digest(v_sleep.id::text || v_now::text, 'sha256'), 'hex')
  );

  return to_jsonb(v_sleep);
end;
$function$;

-- Staff names and first aid status: staff only (it was open to any account that is not a parent)
CREATE OR REPLACE FUNCTION public.get_floor_pfa_status()
 RETURNS TABLE(id uuid, staff_name text, staff_role text, pfa_status text, pfa_expiry_date date, supervised_only boolean, has_qts_eyps_eyts boolean, archived boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'extensions'
AS $function$
  select
    s.id,
    s.staff_name,
    s.staff_role,
    case
      when coalesce(s.pfa_expiry_date, case when s.pfa_expiry ~ '^\d{4}-\d{2}-\d{2}$' then s.pfa_expiry::date else null end) is not null then
        case
          when coalesce(s.pfa_expiry_date, s.pfa_expiry::date) < (now() at time zone 'Europe/London')::date then 'expired'
          when coalesce(s.pfa_expiry_date, s.pfa_expiry::date) <= (now() at time zone 'Europe/London')::date + 60 then 'expiring_soon'
          else 'valid'
        end
      when lower(btrim(coalesce(s.pfa_expiry, ''))) = 'active' then 'valid'
      else 'expired'
    end as pfa_status,
    s.pfa_expiry_date,
    coalesce(s.supervised_only, false) as supervised_only,
    coalesce(s.has_qts_eyps_eyts, false) as has_qts_eyps_eyts,
    coalesce(s.archived, false) as archived
  from public.scr_entries s
  where s.setting_id = public.apcare_setting_id()
    and public.apcare_is_staff()
    and coalesce(s.archived, false) = false
  order by s.staff_name asc;
$function$;

-- "Parent informed" on a dose. Doses cannot be edited directly, so this is the only way to add it.
create or replace function public.mark_dose_parent_informed(p_log_id uuid)
returns jsonb language plpgsql security definer set search_path to 'public', 'extensions'
as $$
declare
  v_setting_id uuid := public.apcare_setting_id();
  v_actor text;
  v_log public.medication_logs%rowtype;
begin
  if not public.apcare_is_staff() then
    raise exception 'Only nursery staff can record this.';
  end if;

  update public.medication_logs
  set parent_informed_at = now()
  where id = p_log_id
    and setting_id = v_setting_id
    and voided_at is null
    and parent_informed_at is null
  returning * into v_log;

  if not found then
    raise exception 'This dose is already marked, has been voided, or could not be found.';
  end if;

  select coalesce(full_name, 'Staff') into v_actor from public.profiles where id = auth.uid();
  insert into public.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (v_setting_id, coalesce(v_actor, 'Staff'), 'Medication',
    format('Recorded that the parent was informed of %s for %s', v_log.medicine_name, v_log.child_label),
    'EYFS 2026 para 3.62',
    encode(digest(v_log.id::text || now()::text, 'sha256'), 'hex'));

  return to_jsonb(v_log);
end;
$$;

-- Everything the parent page shows, and nothing else
create or replace function public.apcare_only(p_row jsonb, p_columns text[])
returns jsonb language sql immutable set search_path to 'public'
as $$
  select jsonb_object_agg(k, p_row -> k) from unnest(p_columns) k;
$$;

create or replace function public.get_parent_portal()
returns jsonb language sql stable security definer set search_path to 'public'
as $$
  with mine as (
    select c.* from public.children c
    where (select public.apcare_is_parent())
      and c.setting_id = (select public.apcare_setting_id())
      and not coalesce(c.archived, false)
      and public.apcare_parent_can_access_child(c.id)
  )
  select jsonb_build_object(
    'children', (
      select coalesce(jsonb_agg(public.apcare_only(to_jsonb(m), array[
        'id', 'first_name', 'last_name', 'date_of_birth', 'allergies', 'weaning_stage'
      ]) order by m.first_name), '[]')
      from mine m),
    'attendance', ( -- today's open sign-in only
      select coalesce(jsonb_agg(public.apcare_only(to_jsonb(a), array[
        'id', 'child_id', 'signed_in_at', 'signed_out_at'
      ])), '[]')
      from public.child_attendance a
      where a.child_id in (select id from mine)
        and a.signed_out_at is null
        and (a.signed_in_at::timestamptz at time zone 'Europe/London')::date
            = (now() at time zone 'Europe/London')::date),
    'observations', (
      select coalesce(jsonb_agg(public.apcare_only(to_jsonb(o), array[
        'id', 'child_id', 'source_type', 'developmental_area', 'created_at',
        'parent_carer_contribution', 'notice', 'what_child_can_do'
      ]) order by o.created_at desc), '[]')
      from (
        select * from public.child_observations x
        where x.child_id in (select id from mine)
          -- "Flag for discussion" notes are left out, so staff can speak to the parent first
          and coalesce(to_jsonb(x) ->> 'flag_for_discussion', 'false') <> 'true'
        order by x.created_at desc limit 40) o),
    'messages', (
      select coalesce(jsonb_agg(public.apcare_only(to_jsonb(g), array[
        'id', 'child_id', 'sender_name', 'message_text', 'created_at'
      ]) order by g.created_at desc), '[]')
      from (
        select * from public.messages y
        where y.child_id in (select id from mine)
        order by y.created_at desc limit 50) g)
  );
$$;

-- 10. NOTHING IS CALLABLE WITHOUT SIGNING IN -------------------------------------------
revoke execute on function
  public.set_child_collection_pin(uuid, text),
  public.verify_child_collection_pin(uuid, text),
  public.sign_out_child_safe(uuid, uuid, text, text, boolean, text, boolean),
  public.record_medication_dose_safe(uuid, numeric, text, text, timestamptz),
  public.start_sleep_session_safe(uuid, text),
  public.void_medication_record(text, uuid, text),
  public.mark_dose_parent_informed(uuid),
  public.get_floor_pfa_status(),
  public.get_parent_portal()
from public, anon;
grant execute on function
  public.set_child_collection_pin(uuid, text),
  public.sign_out_child_safe(uuid, uuid, text, text, boolean, text, boolean),
  public.record_medication_dose_safe(uuid, numeric, text, text, timestamptz),
  public.start_sleep_session_safe(uuid, text),
  public.void_medication_record(text, uuid, text),
  public.mark_dose_parent_informed(uuid),
  public.get_floor_pfa_status(),
  public.get_parent_portal()
to authenticated;
revoke execute on function public.apcare_only(jsonb, text[]) from public, anon, authenticated;
-- Only sign_out_child_safe should check PINs, so guesses cannot be made separately.
revoke execute on function public.verify_child_collection_pin(uuid, text) from authenticated;

-- 11. SELF-TEST ON YOUR OWN TABLES ------------------------------------------------------
-- Acts as one of your staff accounts, tries the everyday actions and the ones that must be
-- refused, then undoes all of it. If any step goes wrong, the whole fix is cancelled and the
-- message names the step.
create or replace function pg_temp.apcare_add(p_table text, p_row jsonb)
returns uuid language plpgsql as $$
declare
  v_columns text;
  v_id uuid;
begin
  -- Adds a row the same way the app does
  select string_agg(format('%I', k), ', ') into v_columns from jsonb_object_keys(p_row) k;
  execute format('insert into public.%1$I (%2$s) select %2$s from jsonb_populate_record(null::public.%1$I, $1) returning id',
    p_table, v_columns) into v_id using p_row;
  return v_id;
end;
$$;

create or replace function pg_temp.apcare_refused(p_sql text, p_expected text)
returns void language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if sqlstate <> p_expected and sqlerrm not ilike '%' || p_expected || '%' then raise; end if;
    return;
  end;
  raise exception 'it was allowed';
end;
$$;

do $$
declare
  v_user uuid;
  v_setting uuid;
  v_child uuid;
  v_room uuid;
  v_staff uuid;
  v_sign_in uuid;
  v_consent uuid;
  v_dose uuid;
  v_sleep uuid;
  v_parent uuid;
  v_result jsonb;
  v_count bigint;
  v_me text := current_user;
  v_step text := 'choosing a staff account and a child';
begin
  select p.id, p.setting_id, c.id into v_user, v_setting, v_child
  from public.profiles p
  join public.children c on c.setting_id = p.setting_id and not coalesce(c.archived, false)
  where p.role::text in ('floor_practitioner', 'manager', 'setting_manager_dsl', 'site_owner')
  order by (p.role::text = 'floor_practitioner') desc, p.id, c.id
  limit 1;
  if v_user is null then
    perform set_config('apcare.self_test', 'skipped, because no nursery has both a staff account and a child', false);
    return;
  end if;
  select id into v_room from public.rooms where setting_id = v_setting limit 1;
  select id into v_staff from public.scr_entries where setting_id = v_setting limit 1;

  begin
    v_step := 'getting ready';
    update public.child_attendance set signed_out_at = now() where child_id = v_child and signed_out_at is null;
    update public.staff_attendance set signed_out_at = now() where setting_id = v_setting and signed_out_at is null;
    update public.sleep_logs set is_active = false, ended_at = now() where child_id = v_child and ended_at is null;
    update public.children set guardian_name = 'Self-test collector' where id = v_child;
    insert into public.child_collection_pins (child_id, setting_id, pin_hash, failed_attempts, locked_until, updated_at)
    values (v_child, v_setting, crypt('4826', gen_salt('bf')), 0, null, now())
    on conflict (child_id) do update
    set pin_hash = excluded.pin_hash, failed_attempts = 0, locked_until = null;

    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_user, 'role', 'authenticated')::text, true);
    perform set_config('request.jwt.claim.sub', v_user::text, true);
    set local role authenticated;

    v_step := 'reading the children list';
    select count(*) into v_count from public.children;
    if v_count = 0 then raise exception 'a member of staff can see no children'; end if;

    v_step := 'signing a child in';
    v_sign_in := pg_temp.apcare_add('child_attendance', jsonb_build_object(
      'setting_id', v_setting, 'child_id', v_child, 'room_id', v_room, 'signed_in_at', now(), 'signed_in_by', v_user));
    v_step := 'refusing a second sign-in';
    perform pg_temp.apcare_refused(format('select pg_temp.apcare_add(%L, %L)', 'child_attendance', jsonb_build_object(
      'setting_id', v_setting, 'child_id', v_child, 'signed_in_at', now())), 'Already signed in today');

    if v_staff is not null then
      v_step := 'signing a member of staff in';
      perform pg_temp.apcare_add('staff_attendance', jsonb_build_object(
        'setting_id', v_setting, 'staff_id', v_staff, 'room_id', v_room, 'signed_in_at', now()));
    end if;

    v_step := 'adding a medicine consent';
    v_consent := pg_temp.apcare_add('medication_consents', jsonb_build_object(
      'setting_id', v_setting, 'child_id', v_child, 'medicine_name', 'Self-test', 'authorised_dose', '5 ml',
      'dose_amount', 5, 'dose_unit', 'ml', 'min_interval_hours', 4, 'max_doses_per_24h', 4, 'reason', 'Self-test',
      'dose_times', '[]'::jsonb, 'is_prescribed', false, 'valid_from', (now() at time zone 'Europe/London')::date,
      'signed_by_parent', 'Self-test'));
    v_step := 'recording a dose';
    v_result := public.record_medication_dose_safe(v_consent, 5, 'ml', null, null);
    v_dose := (v_result ->> 'id')::uuid;
    v_step := 'refusing a second dose too soon';
    perform pg_temp.apcare_refused(format('select public.record_medication_dose_safe(%L, 5, %L)', v_consent, 'ml'), 'minimum interval');
    v_step := 'refusing to rewrite a dose';
    perform pg_temp.apcare_refused(format('update public.medication_logs set dose_given = %L where id = %L', '1 ml', v_dose), '42501');
    v_step := 'marking a parent as informed';
    perform public.mark_dose_parent_informed(v_dose);

    v_step := 'starting a sleep';
    v_result := public.start_sleep_session_safe(v_child, 'Self-test cot');
    v_sleep := (v_result ->> 'id')::uuid;
    v_step := 'saving a sleep check';
    perform pg_temp.apcare_add('sleep_checks', jsonb_build_object(
      'setting_id', v_setting, 'sleep_log_id', v_sleep, 'checked_at', now(), 'checked_by', v_user, 'position', 'Back',
      'breathing_normal', true, 'adult_in_room_confirmed', true, 'cot_empty_confirmed', true));
    v_step := 'ending a sleep';
    update public.sleep_logs set is_active = false, ended_at = now() where id = v_sleep;

    v_step := 'refusing a sign-out without the PIN check';
    perform pg_temp.apcare_refused(format('update public.child_attendance set signed_out_at = now() where id = %L', v_sign_in), 'Use the sign-out screen');
    v_step := 'refusing a wrong collection PIN';
    v_result := public.sign_out_child_safe(v_sign_in, v_child, 'Self-test collector', '0000');
    if v_result ->> 'code' is distinct from 'P0001' then raise exception 'it was allowed'; end if;
    v_step := 'counting a wrong collection PIN';
    execute format('set local role %I', v_me);
    select failed_attempts into v_count from public.child_collection_pins where child_id = v_child;
    if v_count is distinct from 1 then raise exception 'the count is %', v_count; end if;
    set local role authenticated;
    v_step := 'signing a child out with the right PIN';
    v_result := public.sign_out_child_safe(v_sign_in, v_child, 'Self-test collector', '4826');
    if v_result ->> 'signed_out_at' is null then raise exception '%', coalesce(v_result ->> 'message', 'no sign-out time was saved'); end if;

    v_step := 'refusing a change of role';
    perform pg_temp.apcare_refused(format('update public.profiles set role = %L where id = %L', 'site_owner', v_user), '42501');
    v_step := 'refusing to delete a child';
    perform pg_temp.apcare_refused(format('delete from public.children where id = %L', v_child), '42501');

    v_step := 'writing an audit entry';
    insert into public.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
    values (v_setting, 'Someone else', 'Self-test', 'apcare self-test', 'Self-test', 'self-test');
    execute format('set local role %I', v_me);
    v_step := 'saving the real name on an audit entry';
    if exists (select 1 from public.audit_logs where action_description = 'apcare self-test' and actor_name = 'Someone else') then
      raise exception 'the name sent by the browser was kept';
    end if;

    v_step := 'refusing an account that is not set up';
    perform set_config('request.jwt.claims', jsonb_build_object('sub', gen_random_uuid(), 'role', 'authenticated')::text, true);
    perform set_config('request.jwt.claim.sub', '', true);
    set local role authenticated;
    select count(*) into v_count from public.children;
    if v_count > 0 then raise exception 'it could read % children', v_count; end if;

    v_step := 'opening the parent page';
    perform public.get_parent_portal();
    execute format('set local role %I', v_me);
    select l.parent_user_id into v_parent
    from public.parent_child_links l
    join public.profiles p on p.id = l.parent_user_id and p.role::text = 'parent'
    join public.children c on c.id = l.child_id and c.setting_id = p.setting_id and not coalesce(c.archived, false)
    limit 1;
    if v_parent is not null then
      perform set_config('request.jwt.claims', jsonb_build_object('sub', v_parent, 'role', 'authenticated')::text, true);
      perform set_config('request.jwt.claim.sub', v_parent::text, true);
      set local role authenticated;
      if jsonb_array_length(public.get_parent_portal() -> 'children') = 0 then raise exception 'it shows no child'; end if;
      v_step := 'keeping the full child record from a parent';
      select count(*) into v_count from public.children;
      if v_count > 0 then raise exception 'a parent could read % full records', v_count; end if;
    end if;

    raise exception 'apcare self-test passed';
  exception when others then
    -- Reaching here undoes everything the test did
    if sqlerrm <> 'apcare self-test passed' then
      raise exception 'Stopped. Nothing was changed. The self-test failed while %: %', v_step, sqlerrm;
    end if;
  end;
  perform set_config('apcare.self_test', 'passed', false);
end $$;
drop function pg_temp.apcare_add(text, jsonb);
drop function pg_temp.apcare_refused(text, text);

-- Lets ap-care-database-check.sql show which version this database has
comment on function public.apcare_is_staff() is 'AP Care security fix, version 6';

notify pgrst, 'reload schema';
commit;

select 'Version 6 applied. Self-test ' || current_setting('apcare.self_test', true) || '.' as result;
