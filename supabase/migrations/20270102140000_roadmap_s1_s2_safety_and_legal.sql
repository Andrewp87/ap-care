-- ============================================================================
-- Sapling (AP Care) — Roadmap Sections 1 & 2: Safety, Legal & DB Enforcement
--   1. Block sleep mats for babies 12 months and under in Postgres (EYFS 3.86)
--   2. Choking Incident record table, RLS, triggers & RPCs (EYFS 3.71 / 3.79)
--   3. Physical Intervention record table, RLS, triggers & RPCs (EYFS 3.76)
--   4. Database-level safety guards on outings (EYFS 3.91) & accidents (EYFS 3.79)
--   5. Separated parents Collection PIN rule: Managers/DSLs/Owners only
--   6. Family messages for children with no linked parent (explicit internal note
--      or active linked parent recipient enforced in Postgres)
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Safer Sleep (EYFS 2026 para 3.86): Block sleep mats for babies <= 12 months
--    Enforced BOTH in start_sleep_session_safe() AND via BEFORE INSERT/UPDATE
--    trigger on early_years.sleep_logs so no client can bypass the screen rule.
-- ----------------------------------------------------------------------------
create or replace function early_years.apcare_is_clear_cot_identifier(p_cot text)
returns boolean
language sql
immutable
set search_path = core, early_years, extensions
as $$
  select btrim(coalesce(p_cot, '')) <> ''
    and btrim(p_cot) !~* '\m(mat|mats|sleep\s*mat|floor|bean\s*bag|sofa|couch|cushion|bouncer|pram|buggy|pushchair|car\s*seat|rocker)\M'
    and btrim(p_cot) ~* '\m(cot|crib|moses\s*basket)\M';
$$;

create or replace function early_years.apcare_guard_sleep_logs_safety()
returns trigger
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_dob date;
  v_today date := (now() at time zone 'Europe/London')::date;
  v_cot text := btrim(coalesce(new.cot_identifier, ''));
begin
  if (auth.uid() is not null or coalesce(nullif(current_setting('role', true), ''), '') in ('anon', 'authenticated')) or tg_op = 'INSERT' then
    if v_cot = '' then
      raise exception 'Please enter a cot or sleep mat identifier (e.g. Cot 1).'
        using errcode = '22023';
    end if;

    select date_of_birth into v_dob
    from early_years.children
    where id = new.child_id
      and setting_id = new.setting_id;

    if not found then
      raise exception 'Child not found in current setting.'
        using errcode = '42501';
    end if;

    -- Babies 12 months and under must sleep in a clear cot, never a sleep mat (EYFS 3.86)
    if v_dob is not null and v_today <= (v_dob + interval '12 months')::date then
      if not early_years.apcare_is_clear_cot_identifier(v_cot) then
        raise exception 'Babies 12 months and under must sleep in a clear cot — sleep mats are blocked (EYFS 2026 para 3.86).'
          using errcode = 'P0001';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_guard_sleep_logs_safety on early_years.sleep_logs;
create trigger apcare_guard_sleep_logs_safety
  before insert or update of child_id, cot_identifier on early_years.sleep_logs
  for each row execute function early_years.apcare_guard_sleep_logs_safety();

create or replace function early_years.start_sleep_session_safe(p_child_id uuid, p_cot_identifier text)
returns jsonb
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_setting_id uuid := core.apcare_setting_id();
  v_cot text := btrim(coalesce(p_cot_identifier, ''));
  v_child early_years.children%rowtype;
  v_actor_name text;
  v_interval integer := 10;
  v_now timestamptz := now();
  v_today date := (now() at time zone 'Europe/London')::date;
  v_sleep early_years.sleep_logs%rowtype;
begin
  if not core.apcare_is_staff() then
    raise exception 'Only nursery staff can start a sleep session.';
  end if;

  if v_cot = '' then
    raise exception 'Please enter a cot or sleep mat identifier (e.g. Cot 1).';
  end if;

  select * into v_child
  from early_years.children
  where id = p_child_id and setting_id = v_setting_id;

  if not found then
    raise exception 'Child not found in current setting.';
  end if;

  if v_child.date_of_birth is not null and v_today <= (v_child.date_of_birth + interval '12 months')::date then
    if not early_years.apcare_is_clear_cot_identifier(v_cot) then
      raise exception 'Babies 12 months and under must sleep in a clear cot — sleep mats are blocked (EYFS 2026 para 3.86).';
    end if;
  end if;

  if not exists (
    select 1 from early_years.child_attendance
    where child_id = p_child_id
      and setting_id = v_setting_id
      and signed_out_at is null
      and (signed_in_at::timestamptz at time zone 'Europe/London')::date = v_today
  ) then
    raise exception '% % is not signed in today. Check the register before starting a sleep session.',
      v_child.first_name, v_child.last_name;
  end if;

  perform pg_advisory_xact_lock(hashtext('sleep:' || v_setting_id::text));

  if exists (
    select 1 from early_years.sleep_logs
    where child_id = p_child_id
      and setting_id = v_setting_id
      and is_active = true
      and ended_at is null
  ) then
    raise exception '% % already has an active sleep session.', v_child.first_name, v_child.last_name;
  end if;

  if exists (
    select 1 from early_years.sleep_logs
    where setting_id = v_setting_id
      and is_active = true
      and ended_at is null
      and lower(btrim(cot_identifier)) = lower(v_cot)
  ) then
    raise exception '% is already occupied by another sleeping child.', v_cot;
  end if;

  select coalesce(sleep_check_interval_minutes, 10) into v_interval
  from core.settings
  where id = v_setting_id;

  select coalesce(full_name, 'Staff') into v_actor_name
  from core.profiles where id = auth.uid();

  insert into early_years.sleep_logs (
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

  insert into core.audit_logs (
    setting_id, actor_name, category, action_description, legal_basis, integrity_hash
  ) values (
    v_setting_id, coalesce(v_actor_name, 'Staff'), 'Safer Sleep',
    format('Started sleep session for %s (%s)', v_sleep.child_label, v_cot),
    'EYFS 2026 para 3.86',
    encode(digest(v_sleep.id::text || v_now::text, 'sha256'), 'hex')
  );

  return to_jsonb(v_sleep);
end;
$$;

-- ----------------------------------------------------------------------------
-- 2. Choking Incident Record (EYFS 2026 para 3.71 / Ofsted para 3.79)
-- ----------------------------------------------------------------------------
create table if not exists early_years.choking_incidents (
  id uuid primary key default gen_random_uuid(),
  setting_id uuid not null references core.settings(id),
  child_id uuid not null references early_years.children(id),
  child_label text not null,
  incident_date date not null default ((now() at time zone 'Europe/London')::date),
  incident_time text not null,
  location text not null,
  food_or_object text not null,
  food_preparation_note text,
  action_taken text not null,
  first_aider_name text not null,
  ambulance_called boolean not null default false,
  hospital_attended boolean not null default false,
  parent_informed_at timestamptz,
  parent_informed_by text,
  ofsted_notifiable boolean not null default false,
  ofsted_notified_at timestamptz,
  ofsted_notified_by text,
  ofsted_reference text,
  review_preventive_action text,
  recorded_by uuid,
  recorded_by_name text,
  created_at timestamptz not null default now()
);

create index if not exists choking_incidents_setting_date_idx
  on early_years.choking_incidents (setting_id, incident_date desc, created_at desc);

alter table early_years.choking_incidents enable row level security;

drop policy if exists apcare_limit on early_years.choking_incidents;
create policy apcare_limit on early_years.choking_incidents
  as restrictive
  for all
  to authenticated
  using (
    setting_id = (select core.apcare_setting_id())
    and (select core.apcare_is_staff())
  )
  with check (
    setting_id = (select core.apcare_setting_id())
    and (select core.apcare_is_staff())
  );

drop policy if exists choking_incidents_staff_select on early_years.choking_incidents;
create policy choking_incidents_staff_select on early_years.choking_incidents
  for select to authenticated
  using (
    setting_id = (select core.apcare_setting_id())
    and (select core.apcare_is_staff())
  );

drop policy if exists choking_incidents_staff_insert on early_years.choking_incidents;
create policy choking_incidents_staff_insert on early_years.choking_incidents
  for insert to authenticated
  with check (
    setting_id = (select core.apcare_setting_id())
    and (select core.apcare_is_staff())
  );

revoke all on early_years.choking_incidents from anon, authenticated;
grant select, insert on early_years.choking_incidents to authenticated;

drop trigger if exists prevent_delete_choking_incidents on early_years.choking_incidents;
create trigger prevent_delete_choking_incidents
  before delete on early_years.choking_incidents
  for each row execute function core.apcare_prevent_delete();

create or replace function early_years.apcare_guard_choking_incidents()
returns trigger
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_actor text;
  v_child_name text;
begin
  if (auth.uid() is not null or coalesce(nullif(current_setting('role', true), ''), '') in ('anon', 'authenticated')) then
    if not core.apcare_is_staff() then
      raise exception 'Only nursery staff can record a choking incident.'
        using errcode = '42501';
    end if;

    select btrim(coalesce(first_name, '') || ' ' || coalesce(last_name, ''))
    into v_child_name
    from early_years.children
    where id = new.child_id and setting_id = new.setting_id;

    if not found then
      raise exception 'Selected child does not belong to this setting.'
        using errcode = '42501';
    end if;

    if btrim(coalesce(new.location, '')) = '' then
      raise exception 'Please enter where the choking incident occurred.' using errcode = '22023';
    end if;
    if btrim(coalesce(new.food_or_object, '')) = '' then
      raise exception 'Please record the food item or object involved (EYFS 2026 para 3.71).' using errcode = '22023';
    end if;
    if btrim(coalesce(new.action_taken, '')) = '' then
      raise exception 'Please record the first aid and emergency action taken.' using errcode = '22023';
    end if;
    if btrim(coalesce(new.first_aider_name, '')) = '' then
      raise exception 'Please enter the name of the first aider who responded.' using errcode = '22023';
    end if;

    select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Staff')
    into v_actor
    from core.profiles where id = v_uid;

    new.child_label := v_child_name;
    new.recorded_by := v_uid;
    new.recorded_by_name := coalesce(v_actor, 'Staff');
    new.created_at := now();
    if new.ambulance_called or new.hospital_attended then
      new.ofsted_notifiable := true;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_guard_choking_incidents on early_years.choking_incidents;
create trigger apcare_guard_choking_incidents
  before insert on early_years.choking_incidents
  for each row execute function early_years.apcare_guard_choking_incidents();

create or replace function early_years.mark_choking_parent_informed(p_incident_id uuid)
returns early_years.choking_incidents
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_rec early_years.choking_incidents;
begin
  if not core.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only nursery staff can mark a parent as informed.' using errcode = '42501';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Staff')
  into v_actor from core.profiles where id = v_uid;

  update early_years.choking_incidents
  set parent_informed_at = coalesce(parent_informed_at, now()),
      parent_informed_by = coalesce(parent_informed_by, v_actor)
  where id = p_incident_id and setting_id = v_setting
  returning * into v_rec;

  if not found then
    raise exception 'Choking incident record not found.' using errcode = '22023';
  end if;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting, v_actor, 'Choking Incident',
    format('Confirmed parent informed for choking incident (%s — %s)', v_rec.child_label, v_rec.food_or_object),
    'EYFS 2026 para 3.71',
    md5(v_setting::text || '|' || v_rec.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_rec;
end;
$$;

grant execute on function early_years.mark_choking_parent_informed(uuid) to authenticated;
revoke all on function early_years.mark_choking_parent_informed(uuid) from anon;

create or replace function early_years.mark_choking_ofsted_notified(
  p_incident_id uuid,
  p_reference text default null
)
returns early_years.choking_incidents
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_rec early_years.choking_incidents;
begin
  if not core.apcare_is_manager() or v_uid is null or v_setting is null then
    raise exception 'Only a Manager, DSL, or Site Owner can record Ofsted notification.' using errcode = '42501';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Manager')
  into v_actor from core.profiles where id = v_uid;

  update early_years.choking_incidents
  set ofsted_notifiable = true,
      ofsted_notified_at = coalesce(ofsted_notified_at, now()),
      ofsted_notified_by = coalesce(ofsted_notified_by, v_actor),
      ofsted_reference = coalesce(nullif(btrim(p_reference), ''), ofsted_reference)
  where id = p_incident_id and setting_id = v_setting
  returning * into v_rec;

  if not found then
    raise exception 'Choking incident record not found.' using errcode = '22023';
  end if;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting, v_actor, 'Ofsted Notification',
    format('Recorded Ofsted notification for choking incident (%s%s)', v_rec.child_label,
      case when v_rec.ofsted_reference is not null then ', ref ' || v_rec.ofsted_reference else '' end),
    'EYFS 2026 para 3.71 / 3.79',
    md5(v_setting::text || '|' || v_rec.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_rec;
end;
$$;

grant execute on function early_years.mark_choking_ofsted_notified(uuid, text) to authenticated;
revoke all on function early_years.mark_choking_ofsted_notified(uuid, text) from anon;

-- ----------------------------------------------------------------------------
-- 3. Physical Intervention Record (EYFS 2026 para 3.76)
-- ----------------------------------------------------------------------------
create table if not exists early_years.physical_interventions (
  id uuid primary key default gen_random_uuid(),
  setting_id uuid not null references core.settings(id),
  child_id uuid not null references early_years.children(id),
  child_label text not null,
  incident_date date not null default ((now() at time zone 'Europe/London')::date),
  incident_time text not null,
  location text not null,
  reason_category text not null check (reason_category in (
    'Prevent immediate injury to child',
    'Prevent immediate injury to others',
    'Manage serious risk to safety',
    'Other statutory safeguarding reason'
  )),
  antecedent_and_deescalation text not null,
  intervention_description text not null,
  duration_note text,
  staff_involved text not null,
  witnesses text,
  child_injury_or_distress text,
  parent_informed_at timestamptz,
  parent_informed_by text,
  dsl_reviewed_at timestamptz,
  dsl_reviewed_by text,
  dsl_review_note text,
  recorded_by uuid,
  recorded_by_name text,
  created_at timestamptz not null default now()
);

create index if not exists physical_interventions_setting_date_idx
  on early_years.physical_interventions (setting_id, incident_date desc, created_at desc);

alter table early_years.physical_interventions enable row level security;

drop policy if exists apcare_limit on early_years.physical_interventions;
create policy apcare_limit on early_years.physical_interventions
  as restrictive
  for all
  to authenticated
  using (
    setting_id = (select core.apcare_setting_id())
    and (select core.apcare_is_staff())
  )
  with check (
    setting_id = (select core.apcare_setting_id())
    and (select core.apcare_is_staff())
  );

drop policy if exists physical_interventions_staff_select on early_years.physical_interventions;
create policy physical_interventions_staff_select on early_years.physical_interventions
  for select to authenticated
  using (
    setting_id = (select core.apcare_setting_id())
    and (select core.apcare_is_staff())
  );

drop policy if exists physical_interventions_staff_insert on early_years.physical_interventions;
create policy physical_interventions_staff_insert on early_years.physical_interventions
  for insert to authenticated
  with check (
    setting_id = (select core.apcare_setting_id())
    and (select core.apcare_is_staff())
  );

revoke all on early_years.physical_interventions from anon, authenticated;
grant select, insert on early_years.physical_interventions to authenticated;

drop trigger if exists prevent_delete_physical_interventions on early_years.physical_interventions;
create trigger prevent_delete_physical_interventions
  before delete on early_years.physical_interventions
  for each row execute function core.apcare_prevent_delete();

create or replace function early_years.apcare_guard_physical_interventions()
returns trigger
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_actor text;
  v_child_name text;
begin
  if (auth.uid() is not null or coalesce(nullif(current_setting('role', true), ''), '') in ('anon', 'authenticated')) then
    if not core.apcare_is_staff() then
      raise exception 'Only nursery staff can record a physical intervention.'
        using errcode = '42501';
    end if;

    select btrim(coalesce(first_name, '') || ' ' || coalesce(last_name, ''))
    into v_child_name
    from early_years.children
    where id = new.child_id and setting_id = new.setting_id;

    if not found then
      raise exception 'Selected child does not belong to this setting.'
        using errcode = '42501';
    end if;

    if btrim(coalesce(new.location, '')) = '' then
      raise exception 'Please enter where the physical intervention occurred.' using errcode = '22023';
    end if;
    if btrim(coalesce(new.antecedent_and_deescalation, '')) = '' then
      raise exception 'Please record what happened beforehand and de-escalation tried (EYFS 2026 para 3.76).' using errcode = '22023';
    end if;
    if btrim(coalesce(new.intervention_description, '')) = '' then
      raise exception 'Please describe the exact physical intervention used (EYFS 2026 para 3.76).' using errcode = '22023';
    end if;
    if btrim(coalesce(new.staff_involved, '')) = '' then
      raise exception 'Please record the staff member(s) involved.' using errcode = '22023';
    end if;

    select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Staff')
    into v_actor
    from core.profiles where id = v_uid;

    new.child_label := v_child_name;
    new.recorded_by := v_uid;
    new.recorded_by_name := coalesce(v_actor, 'Staff');
    new.created_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_guard_physical_interventions on early_years.physical_interventions;
create trigger apcare_guard_physical_interventions
  before insert on early_years.physical_interventions
  for each row execute function early_years.apcare_guard_physical_interventions();

create or replace function early_years.mark_physical_intervention_parent_informed(p_record_id uuid)
returns early_years.physical_interventions
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_rec early_years.physical_interventions;
begin
  if not core.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only nursery staff can mark a parent as informed.' using errcode = '42501';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Staff')
  into v_actor from core.profiles where id = v_uid;

  update early_years.physical_interventions
  set parent_informed_at = coalesce(parent_informed_at, now()),
      parent_informed_by = coalesce(parent_informed_by, v_actor)
  where id = p_record_id and setting_id = v_setting
  returning * into v_rec;

  if not found then
    raise exception 'Physical intervention record not found.' using errcode = '22023';
  end if;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting, v_actor, 'Physical Intervention',
    format('Confirmed parent informed for physical intervention (%s on %s)', v_rec.child_label, v_rec.incident_date),
    'EYFS 2026 para 3.76',
    md5(v_setting::text || '|' || v_rec.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_rec;
end;
$$;

grant execute on function early_years.mark_physical_intervention_parent_informed(uuid) to authenticated;
revoke all on function early_years.mark_physical_intervention_parent_informed(uuid) from anon;

create or replace function early_years.review_physical_intervention(
  p_record_id uuid,
  p_review_note text
)
returns early_years.physical_interventions
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_note text := btrim(coalesce(p_review_note, ''));
  v_rec early_years.physical_interventions;
begin
  if not core.apcare_is_manager() or v_uid is null or v_setting is null then
    raise exception 'Only a Manager, DSL, or Site Owner can sign off a physical intervention review.' using errcode = '42501';
  end if;

  if length(v_note) < 3 then
    raise exception 'Please enter a brief review note before signing off.' using errcode = '22023';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Manager')
  into v_actor from core.profiles where id = v_uid;

  update early_years.physical_interventions
  set dsl_reviewed_at = now(),
      dsl_reviewed_by = v_actor,
      dsl_review_note = v_note
  where id = p_record_id and setting_id = v_setting
  returning * into v_rec;

  if not found then
    raise exception 'Physical intervention record not found.' using errcode = '22023';
  end if;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting, v_actor, 'Physical Intervention',
    format('Manager/DSL reviewed physical intervention for %s (%s)', v_rec.child_label, v_rec.incident_date),
    'EYFS 2026 para 3.76',
    md5(v_setting::text || '|' || v_rec.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_rec;
end;
$$;

grant execute on function early_years.review_physical_intervention(uuid, text) to authenticated;
revoke all on function early_years.review_physical_intervention(uuid, text) from anon;

-- ----------------------------------------------------------------------------
-- 4. Database-level Safety Guards on Outings (EYFS 3.91) & Accidents (EYFS 3.79)
-- ----------------------------------------------------------------------------
create or replace function early_years.apcare_guard_outing_records()
returns trigger
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
begin
  if (auth.uid() is not null or coalesce(nullif(current_setting('role', true), ''), '') in ('anon', 'authenticated')) then
    if btrim(coalesce(new.destination, '')) = '' then
      raise exception 'Outing destination is required (EYFS 2026 para 3.91).' using errcode = '22023';
    end if;
    if btrim(coalesce(new.pfa_holder_name, '')) = '' then
      raise exception 'A named Paediatric First Aid (PFA) holder is required for every outing (EYFS 2026 para 3.91).' using errcode = '22023';
    end if;
    if not coalesce(new.risk_assessment_completed, false) then
      raise exception 'Outing risk assessment must be confirmed before departure (EYFS 2026 para 3.91).' using errcode = '22023';
    end if;
    if coalesce(new.headcount_out, 0) < 1 then
      raise exception 'Outing departure headcount must be at least 1 child.' using errcode = '22023';
    end if;
    if tg_op = 'UPDATE' and new.status = 'Returned' then
      new.returned_at := coalesce(new.returned_at, now());
      if new.headcount_back is null or new.headcount_back < 0 then
        raise exception 'Return headcount is required when marking an outing returned.' using errcode = '22023';
      end if;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_guard_outing_records on early_years.outing_records;
create trigger apcare_guard_outing_records
  before insert or update on early_years.outing_records
  for each row execute function early_years.apcare_guard_outing_records();

create or replace function early_years.apcare_guard_accident_reports_safety()
returns trigger
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
begin
  if (auth.uid() is not null or coalesce(nullif(current_setting('role', true), ''), '') in ('anon', 'authenticated')) and tg_op = 'INSERT' then
    if btrim(coalesce(new.injury_summary, '')) = '' then
      raise exception 'Injury summary is required on an accident report (EYFS 2026 para 3.79).' using errcode = '22023';
    end if;
    if btrim(coalesce(new.location, '')) = '' then
      raise exception 'Location is required on an accident report.' using errcode = '22023';
    end if;
    if btrim(coalesce(new.first_aid_given, '')) = '' then
      raise exception 'First aid / treatment given is required on an accident report.' using errcode = '22023';
    end if;
    if not exists (
      select 1 from early_years.children
      where id = new.child_id and setting_id = new.setting_id
    ) then
      raise exception 'Selected child does not belong to this setting.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_guard_accident_reports_safety on early_years.accident_reports;
create trigger apcare_guard_accident_reports_safety
  before insert on early_years.accident_reports
  for each row execute function early_years.apcare_guard_accident_reports_safety();

-- ----------------------------------------------------------------------------
-- 5. Separated Parents Collection PIN Rule (Roadmap 2.5):
--    Managers, DSLs, and Site Owners ONLY — prevents one separated parent
--    from changing the PIN and locking out the other parent.
-- ----------------------------------------------------------------------------
create or replace function early_years.set_child_collection_pin(p_child_id uuid, p_pin text)
returns void
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_child early_years.children%rowtype;
  v_actor text;
begin
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    raise exception 'Collection PIN must be exactly 4 digits.';
  end if;

  if not core.apcare_is_manager() then
    raise exception 'Collection PIN changes must be made by a nursery Manager, DSL, or Site Owner so separated parents cannot lock each other out.'
      using errcode = '42501';
  end if;

  select * into v_child from early_years.children
  where id = p_child_id and setting_id = core.apcare_setting_id();

  if not found then
    raise exception 'Child not found in this nursery.' using errcode = '42501';
  end if;

  insert into early_years.child_collection_pins (child_id, setting_id, pin_hash, failed_attempts, locked_until, updated_at)
  values (p_child_id, v_child.setting_id, crypt(p_pin, gen_salt('bf')), 0, null, now())
  on conflict (child_id) do update
  set pin_hash = excluded.pin_hash, failed_attempts = 0, locked_until = null, updated_at = now();

  select coalesce(full_name, 'Manager') into v_actor from core.profiles where id = auth.uid();
  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (v_child.setting_id, coalesce(v_actor, 'Manager'), 'Security',
    format('Changed collection PIN for %s %s', v_child.first_name, v_child.last_name),
    'EYFS 2026 para 3.89',
    encode(digest(p_child_id::text || now()::text, 'sha256'), 'hex'));
end;
$$;

-- ----------------------------------------------------------------------------
-- 6. Messages for Children with No Linked Parent (Roadmap 2.6):
--    Staff messages must either address an active linked parent for that child
--    OR explicitly set is_internal_note = true (never shown in Parent Portal).
-- ----------------------------------------------------------------------------
alter table early_years.messages
  add column if not exists is_internal_note boolean not null default false;

create or replace function early_years.apcare_stamp_message_sender()
returns trigger
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_caller_role text := coalesce(nullif(current_setting('role', true), ''), '');
  v_full_name text;
  v_email text;
  v_role text;
  v_rec_name text;
  v_rec_email text;
begin
  if v_uid is not null or v_caller_role in ('anon', 'authenticated') then
    if v_uid is null then
      raise exception 'You must be signed in to send a message.'
        using errcode = '42501';
    end if;

    select p.full_name, p.email, p.role::text
    into v_full_name, v_email, v_role
    from core.profiles p
    where p.id = v_uid;

    if not found or v_role is null then
      raise exception 'Your account does not have permission to send messages.'
        using errcode = '42501';
    end if;

    new.sender_id := v_uid;
    new.sender_role := v_role;
    new.sender_name := coalesce(
      nullif(btrim(v_full_name), ''),
      nullif(btrim(v_email), ''),
      case when v_role = 'parent' then 'Parent / Carer' else 'Staff' end
    );
    new.created_at := now();

    if v_role = 'parent' then
      -- Parents always message the nursery setting, never another parent directly
      new.is_internal_note := false;
      new.recipient_user_id := null;
      new.recipient_name := null;
    elsif coalesce(new.is_internal_note, false) then
      -- Internal nursery log note only — never delivered to Parent Portal
      new.recipient_user_id := null;
      new.recipient_name := null;
    elsif new.recipient_user_id is not null then
      if new.child_id is not null and not exists (
        select 1 from early_years.parent_child_links pcl
        where pcl.setting_id = new.setting_id
          and pcl.child_id = new.child_id
          and pcl.parent_user_id = new.recipient_user_id
          and pcl.revoked_at is null
      ) then
        raise exception 'Selected parent is not actively linked to this child.'
          using errcode = '42501';
      end if;

      select p.full_name, p.email
      into v_rec_name, v_rec_email
      from core.profiles p
      where p.id = new.recipient_user_id
        and p.setting_id = new.setting_id;

      if not found then
        raise exception 'Selected parent recipient does not belong to this setting.'
          using errcode = '42501';
      end if;

      new.recipient_name := coalesce(nullif(btrim(v_rec_name), ''), nullif(btrim(v_rec_email), ''), 'Parent / Carer');
    else
      raise exception 'No parent account is linked to this child. Select a linked parent recipient, or tick "Save as internal nursery log note only".'
        using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$;

create or replace function early_years.get_parent_portal()
returns jsonb
language sql
stable
security definer
set search_path = core, early_years, extensions
as $$
  with mine as (
    select c.* from early_years.children c
    where (select core.apcare_is_parent())
      and c.setting_id = (select core.apcare_setting_id())
      and not coalesce(c.archived, false)
      and early_years.apcare_parent_can_access_child(c.id)
  )
  select jsonb_build_object(
    'children', (
      select coalesce(jsonb_agg(core.apcare_only(to_jsonb(m), array[
        'id', 'first_name', 'last_name', 'date_of_birth', 'allergies', 'weaning_stage',
        'key_person_id', 'key_person_name'
      ]) order by m.first_name), '[]')
      from mine m),
    'attendance', (
      select coalesce(jsonb_agg(core.apcare_only(to_jsonb(a), array[
        'id', 'child_id', 'signed_in_at', 'signed_out_at'
      ])), '[]')
      from early_years.child_attendance a
      where a.child_id in (select id from mine)
        and a.signed_out_at is null
        and (a.signed_in_at::timestamptz at time zone 'Europe/London')::date
            = (now() at time zone 'Europe/London')::date),
    'observations', (
      select coalesce(jsonb_agg(core.apcare_only(to_jsonb(o), array[
        'id', 'child_id', 'source_type', 'developmental_area', 'created_at',
        'parent_carer_contribution', 'notice', 'what_child_can_do'
      ]) order by o.created_at desc), '[]')
      from (
        select * from early_years.child_observations x
        where x.child_id in (select id from mine)
          and coalesce(to_jsonb(x) ->> 'flag_for_discussion', 'false') <> 'true'
          and (
            coalesce(x.source_type, 'practitioner') <> 'parent'
            or x.created_by = (select auth.uid())
          )
        order by x.created_at desc limit 40) o),
    'messages', (
      select coalesce(jsonb_agg(core.apcare_only(to_jsonb(g), array[
        'id', 'child_id', 'sender_name', 'recipient_name', 'message_text', 'created_at'
      ]) order by g.created_at desc), '[]')
      from (
        select * from early_years.messages y
        where y.child_id in (select id from mine)
          and not coalesce(y.is_internal_note, false)
          and (
            y.sender_id = (select auth.uid())
            or y.recipient_user_id = (select auth.uid())
          )
        order by y.created_at desc limit 50) g)
  );
$$;

commit;

notify pgrst, 'reload schema';
