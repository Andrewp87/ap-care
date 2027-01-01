-- AP Care Part 3.2: Offline-first fire roll call, persistent staff/visitor ticks,
-- unaccounted counts, mandatory early-end reason, and idempotent sync-once RPC.

begin;

-- 1. ADDITIVE COLUMNS ON public.roll_calls ---------------------------------------------
alter table public.roll_calls
  add column if not exists staff_entries jsonb not null default '[]'::jsonb,
  add column if not exists visitor_entries jsonb not null default '[]'::jsonb,
  add column if not exists early_end_reason text,
  add column if not exists unaccounted_children integer not null default 0,
  add column if not exists unaccounted_staff integer not null default 0,
  add column if not exists unaccounted_visitors integer not null default 0;

-- 2. DATABASE GUARD: ENDING EARLY WITH ANYONE UNACCOUNTED REQUIRES A REASON ------------
create or replace function public.apcare_guard_roll_call_end()
returns trigger
language plpgsql
set search_path to 'public'
as $$
declare
  v_missing integer;
begin
  if new.ended_at is not null then
    v_missing := coalesce(new.unaccounted_children, 0)
      + coalesce(new.unaccounted_staff, 0)
      + coalesce(new.unaccounted_visitors, 0);
    if v_missing > 0 and btrim(coalesce(new.early_end_reason, '')) = '' then
      raise exception 'Ending a fire roll call with people still unaccounted for requires a reason.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_guard_roll_call_end on public.roll_calls;
create trigger apcare_guard_roll_call_end
  before insert or update on public.roll_calls
  for each row execute function public.apcare_guard_roll_call_end();

-- 3. IDEMPOTENT SYNC-ONCE RPC FOR ACTIVE & OFFLINE-COMPLETED ROLL CALLS ----------------
create or replace function public.sync_roll_call_safe(
  p_id uuid,
  p_is_drill boolean default true,
  p_started_at timestamptz default null,
  p_ended_at timestamptz default null,
  p_child_entries jsonb default '[]'::jsonb,
  p_staff_entries jsonb default '[]'::jsonb,
  p_visitor_entries jsonb default '[]'::jsonb,
  p_early_end_reason text default null
)
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'extensions'
as $$
declare
  v_setting uuid := public.apcare_setting_id();
  v_uid uuid := auth.uid();
  v_actor text;
  v_existing public.roll_calls%rowtype;
  v_existed boolean := false;
  v_was_ended boolean := false;
  v_rc public.roll_calls%rowtype;
  v_now timestamptz := now();
  v_started timestamptz := coalesce(p_started_at, v_now);
  v_ended timestamptz := p_ended_at;
  v_reason text := nullif(btrim(coalesce(p_early_end_reason, '')), '');
  v_children jsonb := case when jsonb_typeof(coalesce(p_child_entries, '[]'::jsonb)) = 'array' then coalesce(p_child_entries, '[]'::jsonb) else '[]'::jsonb end;
  v_staff jsonb := case when jsonb_typeof(coalesce(p_staff_entries, '[]'::jsonb)) = 'array' then coalesce(p_staff_entries, '[]'::jsonb) else '[]'::jsonb end;
  v_visitors jsonb := case when jsonb_typeof(coalesce(p_visitor_entries, '[]'::jsonb)) = 'array' then coalesce(p_visitor_entries, '[]'::jsonb) else '[]'::jsonb end;
  v_staff_accounted jsonb;
  v_visitors_accounted jsonb;
  v_missing_children integer := 0;
  v_missing_staff integer := 0;
  v_missing_visitors integer := 0;
  v_total_children integer := 0;
  v_total_staff integer := 0;
  v_total_visitors integer := 0;
  v_entries_out jsonb;
begin
  if not public.apcare_is_staff() or v_setting is null or v_uid is null then
    raise exception 'Only nursery staff can run a fire roll call.'
      using errcode = '42501';
  end if;

  if p_id is null then
    raise exception 'Roll call ID is required.';
  end if;

  select * into v_existing from public.roll_calls where id = p_id for update;
  if found then
    if v_existing.setting_id <> v_setting then
      raise exception 'Roll call belongs to another setting.'
        using errcode = '42501';
    end if;
    v_existed := true;
    v_was_ended := (v_existing.ended_at is not null);
  end if;

  -- Idempotency: if this roll call was already synced as ended, return it without duplicating audit entries.
  if v_was_ended then
    select coalesce(jsonb_agg(to_jsonb(e)), '[]'::jsonb)
    into v_entries_out
    from public.roll_call_entries e
    where e.roll_call_id = v_existing.id;
    return jsonb_build_object('roll_call', to_jsonb(v_existing), 'entries', v_entries_out, 'already_synced', true);
  end if;

  -- Compute accounted & unaccounted counts from valid tenant children, staff, and visitors
  select
    count(*),
    count(*) filter (where nullif(btrim(coalesce(elem ->> 'accounted_at', '')), '') is null)
  into v_total_children, v_missing_children
  from jsonb_array_elements(v_children) elem
  join public.children c
    on c.id = (elem ->> 'child_id')::uuid
   and c.setting_id = v_setting;

  select
    count(*),
    count(*) filter (where coalesce((elem ->> 'accounted')::boolean, false) = false),
    coalesce(jsonb_agg(elem ->> 'staff_id') filter (where coalesce((elem ->> 'accounted')::boolean, false) = true and nullif(elem ->> 'staff_id', '') is not null), '[]'::jsonb)
  into v_total_staff, v_missing_staff, v_staff_accounted
  from jsonb_array_elements(v_staff) elem;

  select
    count(*),
    count(*) filter (where coalesce((elem ->> 'accounted')::boolean, false) = false),
    coalesce(jsonb_agg(elem ->> 'name') filter (where coalesce((elem ->> 'accounted')::boolean, false) = true and nullif(elem ->> 'name', '') is not null), '[]'::jsonb)
  into v_total_visitors, v_missing_visitors, v_visitors_accounted
  from jsonb_array_elements(v_visitors) elem;

  if v_ended is not null
     and (v_missing_children + v_missing_staff + v_missing_visitors) > 0
     and v_reason is null then
    raise exception 'Ending a fire roll call with people still unaccounted for requires a reason.';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Staff')
  into v_actor
  from public.profiles
  where id = v_uid;
  v_actor := coalesce(v_actor, 'Staff');

  if not v_existed then
    insert into public.roll_calls (
      id, setting_id, started_at, started_by, ended_at, is_drill,
      staff_accounted, visitors_accounted, staff_entries, visitor_entries,
      early_end_reason, unaccounted_children, unaccounted_staff, unaccounted_visitors
    ) values (
      p_id, v_setting, v_started, v_uid, v_ended, coalesce(p_is_drill, true),
      v_staff_accounted, v_visitors_accounted, v_staff, v_visitors,
      v_reason, v_missing_children, v_missing_staff, v_missing_visitors
    )
    returning * into v_rc;
  else
    update public.roll_calls
    set
      ended_at = coalesce(v_ended, ended_at),
      staff_accounted = v_staff_accounted,
      visitors_accounted = v_visitors_accounted,
      staff_entries = v_staff,
      visitor_entries = v_visitors,
      early_end_reason = coalesce(v_reason, early_end_reason),
      unaccounted_children = v_missing_children,
      unaccounted_staff = v_missing_staff,
      unaccounted_visitors = v_missing_visitors
    where id = p_id
    returning * into v_rc;
  end if;

  -- Upsert child entries strictly for children in this nursery
  insert into public.roll_call_entries (roll_call_id, child_id, accounted_at)
  select
    p_id,
    c.id,
    case
      when nullif(btrim(coalesce(elem ->> 'accounted_at', '')), '') is not null
      then (elem ->> 'accounted_at')::timestamptz
      else null
    end
  from jsonb_array_elements(v_children) elem
  join public.children c
    on c.id = (elem ->> 'child_id')::uuid
   and c.setting_id = v_setting
  on conflict (roll_call_id, child_id) do update
    set accounted_at = excluded.accounted_at;

  if not v_existed then
    insert into public.audit_logs (
      setting_id, actor_name, category, action_description, legal_basis, integrity_hash
    ) values (
      v_setting,
      v_actor,
      'Safety',
      format('Started fire roll call (%s · %s children, %s staff, %s visitors)',
        case when coalesce(p_is_drill, true) then 'DRILL' else 'REAL EMERGENCY' end,
        v_total_children, v_total_staff, v_total_visitors),
      'EYFS 2026 Fire Safety',
      encode(digest(v_setting::text || p_id::text || 'start' || v_now::text, 'sha256'), 'hex')
    );
  end if;

  if v_ended is not null and not v_was_ended then
    insert into public.audit_logs (
      setting_id, actor_name, category, action_description, legal_basis, integrity_hash
    ) values (
      v_setting,
      v_actor,
      'Safety',
      format('Ended fire roll call (%s/%s children, %s/%s staff, %s/%s visitors accounted for%s)',
        v_total_children - v_missing_children, v_total_children,
        v_total_staff - v_missing_staff, v_total_staff,
        v_total_visitors - v_missing_visitors, v_total_visitors,
        case when v_reason is not null then '; early-end reason: ' || v_reason else '' end),
      'EYFS 2026 Fire Safety',
      encode(digest(v_setting::text || p_id::text || 'end' || v_now::text, 'sha256'), 'hex')
    );
  end if;

  select coalesce(jsonb_agg(to_jsonb(e)), '[]'::jsonb)
  into v_entries_out
  from public.roll_call_entries e
  where e.roll_call_id = p_id;

  return jsonb_build_object('roll_call', to_jsonb(v_rc), 'entries', v_entries_out, 'already_synced', false);
end;
$$;

revoke execute on function public.sync_roll_call_safe(uuid, boolean, timestamptz, timestamptz, jsonb, jsonb, jsonb, text) from public, anon;
grant execute on function public.sync_roll_call_safe(uuid, boolean, timestamptz, timestamptz, jsonb, jsonb, jsonb, text) to authenticated;

notify pgrst, 'reload schema';

commit;
