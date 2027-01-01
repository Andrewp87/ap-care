-- AP Care Part 3.6: Server-side Lock Screen PIN with slow bcrypt hash and lockout.
-- Replaces client-side SHA-256 + localStorage PIN checking.

begin;

create table if not exists public.staff_lock_pins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  setting_id uuid not null references public.settings(id) on delete cascade,
  pin_hash text not null,
  failed_attempts integer not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.staff_lock_pins enable row level security;
revoke all on public.staff_lock_pins from public, anon, authenticated;

drop policy if exists apcare_limit on public.staff_lock_pins;
create policy apcare_limit on public.staff_lock_pins
  as restrictive
  for all
  to authenticated
  using (false)
  with check (false);

create or replace function public.get_staff_lock_pin_status()
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := public.apcare_setting_id();
  v_row public.staff_lock_pins%rowtype;
  v_now timestamptz := now();
begin
  if not public.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only nursery staff can check lock screen PIN status.'
      using errcode = '42501';
  end if;

  select * into v_row
  from public.staff_lock_pins
  where user_id = v_uid and setting_id = v_setting;

  if not found then
    return jsonb_build_object(
      'has_pin', false,
      'failed_attempts', 0,
      'locked_out', false,
      'locked_until', null,
      'remaining_attempts', 5
    );
  end if;

  return jsonb_build_object(
    'has_pin', true,
    'failed_attempts', case when v_row.locked_until is not null and v_row.locked_until <= v_now then 0 else v_row.failed_attempts end,
    'locked_out', (v_row.locked_until is not null and v_row.locked_until > v_now),
    'locked_until', case when v_row.locked_until is not null and v_row.locked_until > v_now then v_row.locked_until else null end,
    'remaining_attempts', case
      when v_row.locked_until is not null and v_row.locked_until > v_now then 0
      when v_row.locked_until is not null and v_row.locked_until <= v_now then 5
      else greatest(0, 5 - v_row.failed_attempts)
    end
  );
end;
$$;

create or replace function public.set_staff_lock_pin(p_pin text)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := public.apcare_setting_id();
  v_pin text := btrim(coalesce(p_pin, ''));
  v_hash text;
begin
  if not public.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only nursery staff can set a lock screen PIN.'
      using errcode = '42501';
  end if;

  if v_pin !~ '^[0-9]{4,6}$' then
    raise exception 'PIN must be 4 to 6 digits.';
  end if;

  -- Slow bcrypt hash (cost 10)
  v_hash := crypt(v_pin, gen_salt('bf', 10));

  insert into public.staff_lock_pins (user_id, setting_id, pin_hash, failed_attempts, locked_until, updated_at)
  values (v_uid, v_setting, v_hash, 0, null, now())
  on conflict (user_id) do update
    set setting_id = excluded.setting_id,
        pin_hash = excluded.pin_hash,
        failed_attempts = 0,
        locked_until = null,
        updated_at = now();

  return jsonb_build_object('ok', true, 'has_pin', true);
end;
$$;

create or replace function public.verify_staff_lock_pin(p_pin text)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := public.apcare_setting_id();
  v_pin text := btrim(coalesce(p_pin, ''));
  v_row public.staff_lock_pins%rowtype;
  v_now timestamptz := now();
  v_next_attempts integer;
  v_lock_until timestamptz;
  v_actor text;
begin
  if not public.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only nursery staff can verify a lock screen PIN.'
      using errcode = '42501';
  end if;

  select * into v_row
  from public.staff_lock_pins
  where user_id = v_uid and setting_id = v_setting
  for update;

  if not found then
    return jsonb_build_object(
      'ok', false,
      'has_pin', false,
      'locked_out', false,
      'remaining_attempts', 0
    );
  end if;

  if v_row.locked_until is not null and v_row.locked_until > v_now then
    return jsonb_build_object(
      'ok', false,
      'has_pin', true,
      'locked_out', true,
      'locked_until', v_row.locked_until,
      'remaining_attempts', 0
    );
  end if;

  -- If an earlier lockout window expired, start fresh at 0 attempts
  if v_row.locked_until is not null and v_row.locked_until <= v_now then
    v_row.failed_attempts := 0;
  end if;

  if v_pin <> '' and crypt(v_pin, v_row.pin_hash) = v_row.pin_hash then
    update public.staff_lock_pins
    set failed_attempts = 0,
        locked_until = null,
        updated_at = v_now
    where user_id = v_uid;

    return jsonb_build_object(
      'ok', true,
      'has_pin', true,
      'locked_out', false,
      'locked_until', null,
      'remaining_attempts', 5
    );
  end if;

  v_next_attempts := v_row.failed_attempts + 1;
  if v_next_attempts >= 5 then
    v_lock_until := v_now + interval '5 minutes';
    update public.staff_lock_pins
    set failed_attempts = v_next_attempts,
        locked_until = v_lock_until,
        updated_at = v_now
    where user_id = v_uid;

    select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Staff')
    into v_actor
    from public.profiles where id = v_uid;

    insert into public.audit_logs (
      setting_id, actor_name, category, action_description, legal_basis, integrity_hash
    ) values (
      v_setting,
      coalesce(v_actor, 'Staff'),
      'Security',
      'Staff lock screen PIN locked for 5 minutes after 5 incorrect attempts',
      'UK GDPR Art 32 Security of Processing',
      encode(digest(v_setting::text || v_uid::text || v_now::text, 'sha256'), 'hex')
    );

    return jsonb_build_object(
      'ok', false,
      'has_pin', true,
      'locked_out', true,
      'locked_until', v_lock_until,
      'failed_attempts', v_next_attempts,
      'remaining_attempts', 0
    );
  end if;

  update public.staff_lock_pins
  set failed_attempts = v_next_attempts,
      locked_until = null,
      updated_at = v_now
  where user_id = v_uid;

  return jsonb_build_object(
    'ok', false,
    'has_pin', true,
    'locked_out', false,
    'locked_until', null,
    'failed_attempts', v_next_attempts,
    'remaining_attempts', greatest(0, 5 - v_next_attempts)
  );
end;
$$;

create or replace function public.clear_staff_lock_pin()
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := public.apcare_setting_id();
begin
  if not public.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only nursery staff can clear their lock screen PIN.'
      using errcode = '42501';
  end if;

  delete from public.staff_lock_pins
  where user_id = v_uid and setting_id = v_setting;

  return jsonb_build_object('ok', true, 'has_pin', false);
end;
$$;

revoke execute on function public.get_staff_lock_pin_status() from public, anon;
grant execute on function public.get_staff_lock_pin_status() to authenticated;

revoke execute on function public.set_staff_lock_pin(text) from public, anon;
grant execute on function public.set_staff_lock_pin(text) to authenticated;

revoke execute on function public.verify_staff_lock_pin(text) from public, anon;
grant execute on function public.verify_staff_lock_pin(text) to authenticated;

revoke execute on function public.clear_staff_lock_pin() from public, anon;
grant execute on function public.clear_staff_lock_pin() to authenticated;

notify pgrst, 'reload schema';

commit;
