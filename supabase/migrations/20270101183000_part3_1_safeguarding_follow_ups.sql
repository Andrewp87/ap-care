-- AP Care Part 3.1: Safeguarding follow-ups, statuses, closure outcome & referral review
-- Enforces DSL-only access, immutable dated follow-ups, valid statuses
-- (Open, Monitoring, Referred, Closed), and mandatory outcome when closing.

begin;

-- 1. ADDITIVE COLUMNS ON safeguarding_records ------------------------------------------
alter table public.safeguarding_records
  add column if not exists referrals_checked_at timestamptz,
  add column if not exists referrals_checked_by text,
  add column if not exists closed_at timestamptz,
  add column if not exists closed_by text;

-- 2. IMMUTABLE DATED FOLLOW-UPS TABLE --------------------------------------------------
create table if not exists public.safeguarding_follow_ups (
  id uuid primary key default gen_random_uuid(),
  setting_id uuid not null references public.settings(id) on delete cascade,
  record_id uuid not null references public.safeguarding_records(id) on delete cascade,
  follow_up_date date not null default (now() at time zone 'Europe/London')::date,
  note text not null check (btrim(note) <> ''),
  action_taken text,
  status_after text not null check (status_after in ('Open', 'Monitoring', 'Referred', 'Closed')),
  outcome text,
  referrals jsonb,
  recorded_by uuid not null references public.profiles(id),
  recorded_by_name text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_safeguarding_follow_ups_record
  on public.safeguarding_follow_ups (record_id, follow_up_date, created_at);

alter table public.safeguarding_follow_ups enable row level security;

revoke all on public.safeguarding_follow_ups from public, anon, authenticated;
grant select on public.safeguarding_follow_ups to authenticated;

drop policy if exists apcare_limit on public.safeguarding_follow_ups;
create policy apcare_limit on public.safeguarding_follow_ups as restrictive for all to public
  using ((select public.apcare_is_staff()) and setting_id = (select public.apcare_setting_id()))
  with check ((select public.apcare_is_staff()) and setting_id = (select public.apcare_setting_id()));

drop policy if exists apcare_limit_dsl on public.safeguarding_follow_ups;
create policy apcare_limit_dsl on public.safeguarding_follow_ups as restrictive for all to public
  using ((select public.apcare_is_dsl()))
  with check ((select public.apcare_is_dsl()));

drop policy if exists apcare_dsl_select on public.safeguarding_follow_ups;
create policy apcare_dsl_select on public.safeguarding_follow_ups for select to authenticated
  using ((select public.apcare_is_dsl()) and setting_id = (select public.apcare_setting_id()));

-- 3. PROTECT safeguarding_records FROM DIRECT REWRITES & INVALID CLOSURES --------------
-- Direct updates are revoked so all follow-ups and status changes go through
-- add_safeguarding_follow_up(), preserving original chronology and audit trail.
revoke update on public.safeguarding_records from anon, authenticated;

create or replace function public.apcare_guard_safeguarding_insert()
returns trigger language plpgsql set search_path to 'public'
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if coalesce(new.status, 'Open') not in ('Open', 'Monitoring', 'Referred', 'Closed') then
      raise exception 'Status must be Open, Monitoring, Referred or Closed.';
    end if;
    if new.status = 'Closed' and btrim(coalesce(new.outcome, '')) = '' then
      raise exception 'Closing a safeguarding concern requires an outcome.';
    end if;
    new.created_at := now();
    if new.referrals_checked_at is null then
      new.referrals_checked_at := now();
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_guard_safeguarding_insert on public.safeguarding_records;
create trigger apcare_guard_safeguarding_insert before insert on public.safeguarding_records
  for each row execute function public.apcare_guard_safeguarding_insert();

-- 4. GUARDED FUNCTION TO ADD A DATED FOLLOW-UP & UPDATE STATUS -------------------------
create or replace function public.add_safeguarding_follow_up(
  p_record_id uuid,
  p_follow_up_date date default null,
  p_note text default null,
  p_action_taken text default null,
  p_status text default 'Open',
  p_outcome text default null,
  p_referrals jsonb default null,
  p_mark_referrals_checked boolean default false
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
  v_rec public.safeguarding_records%rowtype;
  v_updated public.safeguarding_records%rowtype;
  v_note text := btrim(coalesce(p_note, ''));
  v_action text := nullif(btrim(coalesce(p_action_taken, '')), '');
  v_status text := btrim(coalesce(p_status, ''));
  v_outcome text := nullif(btrim(coalesce(p_outcome, '')), '');
  v_date date := coalesce(p_follow_up_date, (now() at time zone 'Europe/London')::date);
  v_now timestamptz := now();
  v_follow_up_id uuid := gen_random_uuid();
  v_referrals jsonb;
  v_chronology jsonb;
  v_entry jsonb;
begin
  if not public.apcare_is_dsl() or v_setting is null or v_uid is null then
    raise exception 'Only the Designated Safeguarding Lead or Site Owner can update safeguarding concerns.'
      using errcode = '42501';
  end if;

  if v_note = '' then
    raise exception 'Please enter a follow-up note.';
  end if;

  if v_status not in ('Open', 'Monitoring', 'Referred', 'Closed') then
    raise exception 'Status must be Open, Monitoring, Referred or Closed.';
  end if;

  if v_status = 'Closed' and v_outcome is null then
    raise exception 'Closing a safeguarding concern requires an outcome.';
  end if;

  select * into v_rec
  from public.safeguarding_records
  where id = p_record_id and setting_id = v_setting
  for update;

  if not found then
    raise exception 'Safeguarding record not found.';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'DSL')
  into v_actor
  from public.profiles
  where id = v_uid;
  v_actor := coalesce(v_actor, 'DSL');

  if p_referrals is not null then
    v_referrals := jsonb_build_object(
      'children_social_care', coalesce((p_referrals ->> 'children_social_care')::boolean, false),
      'police', coalesce((p_referrals ->> 'police')::boolean, false),
      'lado', coalesce((p_referrals ->> 'lado')::boolean, false),
      'ofsted', coalesce((p_referrals ->> 'ofsted')::boolean, false),
      'notes', nullif(btrim(coalesce(p_referrals ->> 'notes', '')), '')
    );
  else
    v_referrals := coalesce(v_rec.referrals, '{}'::jsonb);
  end if;

  insert into public.safeguarding_follow_ups (
    id, setting_id, record_id, follow_up_date, note, action_taken,
    status_after, outcome, referrals, recorded_by, recorded_by_name, created_at
  ) values (
    v_follow_up_id, v_setting, v_rec.id, v_date, v_note, v_action,
    v_status, v_outcome, v_referrals, v_uid, v_actor, v_now
  );

  -- Preserve original concern as first chronology entry if an older row had none
  v_chronology := coalesce(v_rec.chronology, '[]'::jsonb);
  if jsonb_typeof(v_chronology) <> 'array' then
    v_chronology := '[]'::jsonb;
  end if;
  if jsonb_array_length(v_chronology) = 0 and nullif(btrim(coalesce(v_rec.chronology_note, '')), '') is not null then
    v_chronology := jsonb_build_array(
      jsonb_build_object(
        'at', v_rec.created_at,
        'date', coalesce(v_rec.incident_date, (v_rec.created_at at time zone 'Europe/London')::date),
        'by', 'Initial log',
        'note', v_rec.chronology_note,
        'action_taken', v_rec.action_taken,
        'status', coalesce(v_rec.status, 'Open')
      )
    );
  end if;

  v_entry := jsonb_build_object(
    'id', v_follow_up_id,
    'date', v_date,
    'at', v_now,
    'by', v_actor,
    'note', v_note,
    'action_taken', v_action,
    'status', v_status,
    'outcome', v_outcome,
    'referrals', v_referrals
  );
  v_chronology := v_chronology || jsonb_build_array(v_entry);

  update public.safeguarding_records
  set
    status = v_status,
    outcome = coalesce(v_outcome, outcome),
    referrals = v_referrals,
    chronology = v_chronology,
    referrals_checked_at = case
      when p_mark_referrals_checked or p_referrals is not null then coalesce(referrals_checked_at, v_now)
      else referrals_checked_at
    end,
    referrals_checked_by = case
      when p_mark_referrals_checked or p_referrals is not null then coalesce(referrals_checked_by, v_actor)
      else referrals_checked_by
    end,
    closed_at = case when v_status = 'Closed' then v_now else null end,
    closed_by = case when v_status = 'Closed' then v_actor else null end
  where id = v_rec.id
  returning * into v_updated;

  insert into public.audit_logs (
    setting_id, actor_name, category, action_description, legal_basis, integrity_hash
  ) values (
    v_setting,
    v_actor,
    'Safeguarding',
    format('Follow-up logged (%s) for %s (%s)', v_status, v_rec.child_initials, v_rec.category),
    'EYFS 2026 Safeguarding',
    encode(digest(v_setting::text || v_rec.id::text || v_follow_up_id::text || v_now::text, 'sha256'), 'hex')
  );

  return to_jsonb(v_updated);
end;
$$;

revoke execute on function public.add_safeguarding_follow_up(uuid, date, text, text, text, text, jsonb, boolean) from public, anon;
grant execute on function public.add_safeguarding_follow_up(uuid, date, text, text, text, text, jsonb, boolean) to authenticated;

notify pgrst, 'reload schema';

commit;
