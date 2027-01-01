-- AP Care: platform administrator (version 1)
-- A user type for AP Care employees only. Nobody at a nursery can be one.
--
-- Run this whole file after ap-care-security-fix.sql version 6. It stops if that has not been run.
-- The result should be "Platform administrator version 1 added. Self-test passed."
--
-- Nobody is an administrator until you add them, in the Supabase SQL editor:
--   select public.platform_add_admin('name@example.com', 'Full Name, job title');
-- To remove one:
--   select public.platform_remove_admin('name@example.com');
-- The login must already exist, and must not belong to a nursery. Use a separate one.
--
-- An administrator CAN see the list of nurseries, and add or rename one. They CAN see staff logins
-- (name, email, role and last sign-in), and give one a nursery and role or take them away.
-- Everything they change is logged, and the nursery sees it in its own audit log.
-- An administrator CANNOT see any child, parent, medical, safeguarding or staff (SCR) record.
-- Two-step sign-in is required. Until the app offers it, these functions refuse everyone.

begin;

do $$
begin
  if coalesce(obj_description(to_regprocedure('public.apcare_is_staff()'), 'pg_proc'), '')
     not like 'AP Care security fix, version%' then
    raise exception 'Stopped. Nothing was changed. Run ap-care-security-fix.sql version 6 first.';
  end if;
end $$;

-- 1. WHO IS AN ADMINISTRATOR, AND WHAT THEY HAVE DONE ----------------------------------
-- Kept apart from profiles on purpose: no screen or function that changes roles can ever create one.
create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  note text,
  added_at timestamptz not null default now()
);
create table if not exists public.platform_log (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  admin_email text not null,
  action text not null,
  setting_id uuid,
  account_id uuid
);

do $$
declare t text;
begin
  foreach t in array array['platform_admins', 'platform_log'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('drop policy if exists apcare_limit on public.%I', t);
    execute format('create policy apcare_limit on public.%I as restrictive for all to public using (false) with check (false)', t);
  end loop;
end $$;

create or replace function public.platform_log_is_permanent()
returns trigger language plpgsql set search_path to 'public'
as $$
begin
  raise exception 'The platform log cannot be changed or deleted.';
end;
$$;
drop trigger if exists platform_log_is_permanent on public.platform_log;
create trigger platform_log_is_permanent before update or delete on public.platform_log
  for each row execute function public.platform_log_is_permanent();
drop trigger if exists platform_log_no_truncate on public.platform_log;
create trigger platform_log_no_truncate before truncate on public.platform_log
  for each statement execute function public.platform_log_is_permanent();

-- 2. AN ADMINISTRATOR NEVER BELONGS TO A NURSERY ---------------------------------------
-- Checked both ways round, including for changes made in the Supabase dashboard.
create or replace function public.platform_keep_apart()
returns trigger language plpgsql security definer set search_path to 'public'
as $$
begin
  if tg_table_name = 'platform_admins' then
    if exists (select 1 from public.profiles where id = new.user_id and setting_id is not null)
       or exists (select 1 from public.parent_child_links where parent_user_id = new.user_id) then
      raise exception 'That login belongs to a nursery or a parent. Create a separate login for this person.';
    end if;
  elsif new.setting_id is not null
     and exists (select 1 from public.platform_admins where user_id = new.id) then
    raise exception 'An AP Care administrator cannot belong to a nursery. Use a separate login.';
  end if;
  return new;
end;
$$;
drop trigger if exists platform_keep_apart on public.platform_admins;
create trigger platform_keep_apart before insert or update on public.platform_admins
  for each row execute function public.platform_keep_apart();
drop trigger if exists platform_keep_apart on public.profiles;
create trigger platform_keep_apart before insert or update on public.profiles
  for each row execute function public.platform_keep_apart();

-- 3. THE TEST EVERY FUNCTION BELOW USES ------------------------------------------------
-- "aal2" is how Supabase marks a session that has passed two-step sign-in.
create or replace function public.apcare_two_step_done()
returns boolean language sql stable set search_path to 'public'
as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'aal', '') = 'aal2';
$$;

create or replace function public.apcare_is_platform_admin()
returns boolean language sql stable security definer set search_path to 'public'
as $$
  select public.apcare_two_step_done()
    and exists (select 1 from public.platform_admins where user_id = auth.uid());
$$;

-- Tells the app which screen to show. It says nothing about anyone else.
create or replace function public.platform_status()
returns jsonb language sql stable security definer set search_path to 'public'
as $$
  select jsonb_build_object(
    'admin', exists (select 1 from public.platform_admins where user_id = auth.uid()),
    'two_step', public.apcare_two_step_done());
$$;

create or replace function public.platform_check()
returns text language plpgsql stable security definer set search_path to 'public'
as $$
begin
  if not public.apcare_is_platform_admin() then
    raise exception 'Only an AP Care administrator who has passed two-step sign-in can do this.'
      using errcode = '42501';
  end if;
  return (select email from public.platform_admins where user_id = auth.uid());
end;
$$;

-- 4. WHAT AN ADMINISTRATOR CAN DO ------------------------------------------------------
-- Nurseries, with counts only
create or replace function public.platform_nurseries()
returns table (id uuid, name text, regulator_urn text, children bigint, staff_logins bigint, parent_logins bigint)
language plpgsql stable security definer set search_path to 'public'
as $$
begin
  perform public.platform_check();
  return query
    select s.id, s.name::text, s.regulator_urn::text,
      (select count(*) from public.children c where c.setting_id = s.id and not coalesce(c.archived, false)),
      (select count(*) from public.profiles p where p.setting_id = s.id
        and p.role::text in ('site_owner', 'setting_manager_dsl', 'manager', 'floor_practitioner')),
      (select count(*) from public.profiles p where p.setting_id = s.id and p.role::text = 'parent')
    from public.settings s
    order by s.name;
end;
$$;

-- Adds a nursery, or renames one when p_id is given
create or replace function public.platform_save_nursery(p_name text, p_regulator_urn text default null, p_id uuid default null)
returns uuid language plpgsql security definer set search_path to 'public', 'extensions'
as $$
declare
  v_admin text := public.platform_check();
  v_name text := btrim(coalesce(p_name, ''));
  v_urn text := nullif(btrim(coalesce(p_regulator_urn, '')), '');
  v_old text;
  v_id uuid := p_id;
begin
  if length(v_name) < 2 then
    raise exception 'Enter the nursery''s name.';
  end if;
  if v_urn is not null and exists (
    select 1 from public.settings s where lower(s.regulator_urn::text) = lower(v_urn) and s.id is distinct from p_id) then
    raise exception 'Another nursery already has Ofsted number %.', v_urn;
  end if;

  if p_id is null then
    insert into public.settings (name, regulator_urn) values (v_name, v_urn) returning settings.id into v_id;
  else
    select s.name into v_old from public.settings s where s.id = p_id for update;
    if not found then
      raise exception 'Nursery not found.';
    end if;
    update public.settings s set name = v_name, regulator_urn = coalesce(v_urn, s.regulator_urn) where s.id = p_id;
  end if;

  perform public.platform_record(v_admin, v_id, null, case when p_id is null
    then format('Added the nursery %s', v_name)
    else format('Changed the nursery %s to %s%s', v_old, v_name, coalesce(', Ofsted number ' || v_urn, '')) end);
  return v_id;
end;
$$;

-- Staff logins, and logins that have no nursery yet. Parents' logins are left to the nursery.
create or replace function public.platform_accounts(p_setting_id uuid default null)
returns table (id uuid, full_name text, email text, role text, setting_id uuid, nursery text, last_sign_in_at timestamptz)
language plpgsql stable security definer set search_path to 'public'
as $$
begin
  perform public.platform_check();
  return query
    select p.id, p.full_name::text, p.email::text, case when p.setting_id is null then null else p.role::text end,
      p.setting_id, s.name::text, u.last_sign_in_at
    from public.profiles p
    left join public.settings s on s.id = p.setting_id
    left join auth.users u on u.id = p.id
    where (p_setting_id is null or p.setting_id = p_setting_id)
      and ((p.setting_id is null and p.role::text <> 'parent'
          and not exists (select 1 from public.parent_child_links l where l.parent_user_id = p.id))
        or p.role::text in ('site_owner', 'setting_manager_dsl', 'manager', 'floor_practitioner'))
      and not exists (select 1 from public.platform_admins a where a.user_id = p.id)
    order by s.name nulls first, p.full_name;
end;
$$;

-- Gives a staff login a nursery and role. With both left empty, it takes them away.
create or replace function public.platform_set_account(p_account_id uuid, p_setting_id uuid default null, p_role text default null)
returns void language plpgsql security definer set search_path to 'public', 'extensions'
as $$
declare
  v_admin text := public.platform_check();
  v_old public.profiles%rowtype;
  v_who text;
begin
  select * into v_old from public.profiles where profiles.id = p_account_id for update;
  if not found then
    raise exception 'Login not found.';
  end if;
  if exists (select 1 from public.platform_admins where user_id = p_account_id) then
    raise exception 'An AP Care administrator''s own login cannot be changed here.' using errcode = '42501';
  end if;
  if v_old.role::text = 'parent' or exists (select 1 from public.parent_child_links where parent_user_id = p_account_id) then
    raise exception 'This is a parent''s login. The nursery looks after it.' using errcode = '42501';
  end if;
  if (p_setting_id is null) <> (p_role is null) then
    raise exception 'Choose both a nursery and a role, or neither to remove access.';
  end if;
  if p_role is not null and p_role not in ('site_owner', 'setting_manager_dsl', 'manager', 'floor_practitioner') then
    raise exception 'Choose a staff role.';
  end if;
  if p_setting_id is not null and not exists (select 1 from public.settings s where s.id = p_setting_id) then
    raise exception 'Nursery not found.';
  end if;

  execute format('update public.profiles set setting_id = $1, role = %L where id = $2', coalesce(p_role, 'guardian'))
    using p_setting_id, p_account_id;

  v_who := format('%s (%s)', coalesce(v_old.full_name, 'a login'), v_old.email);
  if v_old.setting_id is not null and v_old.setting_id is distinct from p_setting_id then
    perform public.platform_record(v_admin, v_old.setting_id, p_account_id,
      format('Removed access for %s, who was %s', v_who, v_old.role));
  end if;
  if p_setting_id is not null then
    perform public.platform_record(v_admin, p_setting_id, p_account_id, format('Gave %s the role %s', v_who, p_role));
  end if;
end;
$$;

-- What administrators have done, newest first
create or replace function public.platform_activity(p_limit integer default 200)
returns table (created_at timestamptz, admin_email text, action text, nursery text)
language plpgsql stable security definer set search_path to 'public'
as $$
begin
  perform public.platform_check();
  return query
    select l.created_at, l.admin_email, l.action, s.name::text
    from public.platform_log l left join public.settings s on s.id = l.setting_id
    order by l.id desc
    limit least(greatest(coalesce(p_limit, 200), 1), 1000);
end;
$$;

-- Writes to the platform log and to the nursery's own audit log. Used only by the functions above.
create or replace function public.platform_record(p_admin text, p_setting_id uuid, p_account_id uuid, p_action text)
returns void language plpgsql security definer set search_path to 'public', 'extensions'
as $$
begin
  insert into public.platform_log (admin_email, action, setting_id, account_id)
  values (p_admin, p_action, p_setting_id, p_account_id);
  if p_setting_id is not null then
    insert into public.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
    values (p_setting_id, format('AP Care administrator (%s)', p_admin), 'Accounts', p_action, 'Platform administration',
      encode(digest(p_setting_id::text || p_action || now()::text, 'sha256'), 'hex'));
  end if;
end;
$$;

-- Until now nobody could ever remove a site owner, even one who had left. Now an administrator can.
create or replace function public.prevent_site_owner_demotion()
returns trigger language plpgsql set search_path to 'public'
as $$
begin
  if old.role = 'site_owner' and new.role is distinct from 'site_owner' and not public.apcare_is_platform_admin() then
    raise exception 'Only an AP Care administrator can remove or change a site owner.';
  end if;
  return new;
end;
$$;

-- 5. ADDING AND REMOVING ADMINISTRATORS: SUPABASE DASHBOARD ONLY -----------------------
create or replace function public.platform_add_admin(p_email text, p_note text default null)
returns text language plpgsql set search_path to 'public'
as $$
declare v_id uuid;
begin
  select id into v_id from auth.users where lower(email) = lower(btrim(p_email));
  if v_id is null then
    raise exception 'There is no login for %. Create it first, under Authentication in Supabase.', p_email;
  end if;
  if exists (select 1 from public.platform_admins where user_id = v_id) then
    return p_email || ' is already an administrator.';
  end if;
  insert into public.platform_admins (user_id, email, note) values (v_id, lower(btrim(p_email)), p_note);
  insert into public.platform_log (admin_email, action, account_id)
  values ('Supabase dashboard', 'Added administrator ' || lower(btrim(p_email)) || coalesce(' (' || p_note || ')', ''), v_id);
  return p_email || ' is now an administrator.';
end;
$$;

create or replace function public.platform_remove_admin(p_email text)
returns text language plpgsql set search_path to 'public'
as $$
declare v_id uuid;
begin
  delete from public.platform_admins where email = lower(btrim(p_email)) returning user_id into v_id;
  if v_id is null then
    raise exception '% is not an administrator.', p_email;
  end if;
  insert into public.platform_log (admin_email, action, account_id)
  values ('Supabase dashboard', 'Removed administrator ' || lower(btrim(p_email)), v_id);
  return p_email || ' is no longer an administrator.';
end;
$$;

-- 6. WHO MAY CALL WHAT -----------------------------------------------------------------
do $$
declare r record;
begin
  for r in
    select p.oid::regprocedure as f, p.proname as n from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and (p.proname like 'platform\_%' or p.proname in ('apcare_is_platform_admin', 'apcare_two_step_done'))
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', r.f);
    if exists (select 1 from pg_roles where rolname = 'service_role') then
      execute format('revoke execute on function %s from service_role', r.f);
    end if;
    if r.n in ('platform_status', 'platform_nurseries', 'platform_save_nursery', 'platform_accounts',
               'platform_set_account', 'platform_activity', 'apcare_is_platform_admin') then
      execute format('grant execute on function %s to authenticated', r.f);
    end if;
  end loop;
end $$;

-- 7. SELF-TEST ON YOUR OWN TABLES ------------------------------------------------------
-- Makes a pretend administrator, tries what they may and may not do, then undoes all of it.
do $$
declare
  v_me text := current_user;
  v_admin uuid := gen_random_uuid();
  v_login uuid := gen_random_uuid();
  v_new uuid;
  v_count bigint;
  v_step text := 'creating a pretend login';
begin
  begin
    insert into auth.users (id, email) values (v_admin, 'platform-self-test@apcare.invalid'), (v_login, 'login-self-test@apcare.invalid');
    insert into public.profiles (id, full_name, email, role) values (v_login, 'Self-test', 'login-self-test@apcare.invalid', 'guardian') on conflict (id) do nothing;
    v_step := 'adding an administrator';
    perform public.platform_add_admin('platform-self-test@apcare.invalid', 'Self-test');

    v_step := 'refusing an administrator without two-step sign-in';
    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_admin, 'role', 'authenticated', 'aal', 'aal1')::text, true);
    perform set_config('request.jwt.claim.sub', v_admin::text, true);
    set local role authenticated;
    begin
      perform public.platform_nurseries();
      raise exception 'it was allowed';
    exception when insufficient_privilege then null;
    end;

    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_admin, 'role', 'authenticated', 'aal', 'aal2')::text, true);
    v_step := 'listing nurseries';
    select count(*) into v_count from public.platform_nurseries();
    v_step := 'adding a nursery';
    v_new := public.platform_save_nursery('Self-test nursery');
    v_step := 'giving a login a role';
    perform public.platform_set_account(v_login, v_new, 'manager');
    v_step := 'listing logins';
    select count(*) into v_count from public.platform_accounts(v_new);
    if v_count <> 1 then raise exception 'it listed % logins, not 1', v_count; end if;
    v_step := 'keeping children''s records from an administrator';
    select count(*) into v_count from public.children;
    if v_count > 0 then raise exception 'it could read % children', v_count; end if;

    v_step := 'refusing everyone else';
    perform set_config('request.jwt.claims', jsonb_build_object('sub', v_login, 'role', 'authenticated', 'aal', 'aal2')::text, true);
    perform set_config('request.jwt.claim.sub', v_login::text, true);
    begin
      perform public.platform_nurseries();
      raise exception 'a manager was allowed';
    exception when insufficient_privilege then null;
    end;
    execute format('set local role %I', v_me);

    v_step := 'writing to the nursery''s audit log';
    select count(*) into v_count from public.audit_logs where setting_id = v_new and actor_name like 'AP Care administrator%';
    if v_count <> 2 then raise exception 'it has % entries, not 2', v_count; end if;
    v_step := 'refusing an administrator a place at a nursery';
    begin
      update public.profiles set setting_id = v_new where id = v_admin;
      if found then raise exception 'it was allowed'; end if;
    exception when raise_exception then
      if sqlerrm not like 'An AP Care administrator cannot belong%' then raise; end if;
    end;

    raise exception 'platform self-test passed';
  exception when others then
    -- Reaching here undoes everything the test did
    if sqlerrm = 'platform self-test passed' then
      perform set_config('apcare.platform_test', 'passed', false);
    elsif v_step = 'creating a pretend login' then
      perform set_config('apcare.platform_test', 'skipped, because this database does not allow a pretend login', false);
    else
      raise exception 'Stopped. Nothing was changed. The self-test failed while %: %', v_step, sqlerrm;
    end if;
  end;
end $$;

comment on function public.apcare_is_platform_admin() is 'AP Care platform administrator, version 1';
notify pgrst, 'reload schema';
commit;

select 'Platform administrator version 1 added. Self-test ' || current_setting('apcare.platform_test', true) || '.' as result;
