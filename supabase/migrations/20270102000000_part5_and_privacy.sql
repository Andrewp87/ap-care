-- ============================================================================
-- Sapling (AP Care Early Years) — Part 5 & Pre-Pilot Privacy Migration
-- Idempotent & additive (zero dropped columns, zero deleted rows):
--   1. Q6: Restrict core.invoices to Managers, DSLs, and Site Owners only
--   2. Q8: Separated parents' privacy on early_years.messages & Home Voice
--   3. 5.1: Key Person columns on early_years.children (+ exposed in parent portal)
--   4. 5.2: Immutable amendments trail + RPCs for accident_reports & child_observations
--   5. 5.3: Ofsted notification tracking + RPC on early_years.accident_reports
--   6. 5.4: First Aider at Mealtimes table (early_years.mealtime_pfa_checks)
--   7. 5.5: Outings & Risk Assessments table (early_years.outing_records)
--   8. 5.6 & 5.7: Nursery User Invitations (core.setting_invitations) + Member Roles RPCs
--   9. 5.9: Restore archived child RPC (early_years.restore_archived_child)
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Q6: Restrict core.invoices to Managers, DSLs, and Site Owners only
-- ----------------------------------------------------------------------------
drop policy if exists apcare_limit_manager on core.invoices;
create policy apcare_limit_manager
  on core.invoices
  as restrictive
  for all
  to authenticated
  using ((select core.apcare_is_manager()))
  with check ((select core.apcare_is_manager()));

-- ----------------------------------------------------------------------------
-- 2. Q8: Separated parents' privacy on messages & Home Voice observations
-- ----------------------------------------------------------------------------
alter table early_years.messages
  add column if not exists recipient_user_id uuid references auth.users(id) on delete set null,
  add column if not exists recipient_name text;

create index if not exists idx_messages_recipient_user
  on early_years.messages (setting_id, child_id, recipient_user_id);

drop policy if exists apcare_limit_parent_private on early_years.messages;
create policy apcare_limit_parent_private
  on early_years.messages
  as restrictive
  for select
  to authenticated
  using (
    (select core.apcare_is_staff())
    or sender_id = (select auth.uid())
    or recipient_user_id = (select auth.uid())
  );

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
      new.recipient_user_id := null;
      new.recipient_name := null;
    elsif new.recipient_user_id is not null then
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
      new.recipient_name := null;
    end if;
  end if;
  return new;
end;
$$;

-- Staff helper to list linked parent accounts per child so staff choose which parent receives a reply
create or replace function early_years.list_setting_parent_links()
returns table (
  child_id uuid,
  parent_user_id uuid,
  full_name text,
  email text
)
language sql
stable
security definer
set search_path = core, early_years, extensions
as $$
  select
    pcl.child_id,
    pcl.parent_user_id,
    coalesce(nullif(btrim(p.full_name), ''), nullif(btrim(p.email), ''), 'Parent / Carer') as full_name,
    p.email
  from early_years.parent_child_links pcl
  join core.profiles p on p.id = pcl.parent_user_id
  where (select core.apcare_is_staff())
    and pcl.setting_id = (select core.apcare_setting_id())
  order by full_name;
$$;

revoke all on function early_years.list_setting_parent_links() from public, anon;
grant execute on function early_years.list_setting_parent_links() to authenticated;

-- ----------------------------------------------------------------------------
-- 3. 5.1: Key Person columns on early_years.children
-- ----------------------------------------------------------------------------
alter table early_years.children
  add column if not exists key_person_id uuid references core.scr_entries(id) on delete set null,
  add column if not exists key_person_name text;

create index if not exists idx_children_key_person
  on early_years.children (setting_id, key_person_id);

-- Update get_parent_portal() for Key Person + Separated Parents' privacy (Q8)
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
          -- Separated parents: show practitioner notes + ONLY this parent's own Home Voice notes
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
          -- Separated parents: show ONLY messages sent by or addressed to this parent
          and (
            y.sender_id = (select auth.uid())
            or y.recipient_user_id = (select auth.uid())
          )
        order by y.created_at desc limit 50) g)
  );
$$;

-- ----------------------------------------------------------------------------
-- 4. 5.2 & 5.3: Immutable Amendments + Ofsted Notification Prompt
-- ----------------------------------------------------------------------------
alter table early_years.accident_reports
  add column if not exists amendments jsonb not null default '[]'::jsonb,
  add column if not exists ofsted_notifiable boolean not null default false,
  add column if not exists ofsted_notified_at timestamptz,
  add column if not exists ofsted_reference text,
  add column if not exists ofsted_notified_by text;

alter table early_years.child_observations
  add column if not exists amendments jsonb not null default '[]'::jsonb;

create or replace function early_years.amend_accident_report(
  p_accident_id uuid,
  p_reason text,
  p_note text
)
returns early_years.accident_reports
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_rec early_years.accident_reports;
  v_entry jsonb;
begin
  if not core.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only signed-in nursery staff can amend an accident report.'
      using errcode = '42501';
  end if;

  if length(btrim(coalesce(p_reason, ''))) < 3 then
    raise exception 'Please enter a brief reason for the amendment (at least 3 characters).'
      using errcode = '22023';
  end if;

  if length(btrim(coalesce(p_note, ''))) < 3 then
    raise exception 'Please enter the correction or additional details.'
      using errcode = '22023';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Staff')
  into v_actor
  from core.profiles
  where id = v_uid;

  select * into v_rec
  from early_years.accident_reports
  where id = p_accident_id and setting_id = v_setting
  for update;

  if not found then
    raise exception 'Accident report not found in your setting.'
      using errcode = 'P0002';
  end if;

  v_entry := jsonb_build_object(
    'id', gen_random_uuid()::text,
    'at', now(),
    'by_user_id', v_uid::text,
    'by_name', v_actor,
    'reason', btrim(p_reason),
    'note', btrim(p_note)
  );

  update early_years.accident_reports
  set amendments = coalesce(amendments, '[]'::jsonb) || jsonb_build_array(v_entry)
  where id = v_rec.id
  returning * into v_rec;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Accident',
    format('Amended accident report for %s (original preserved): %s', coalesce(v_rec.child_label, 'child'), btrim(p_reason)),
    'EYFS 2026 Statutory Framework',
    md5(v_setting::text || '|' || v_rec.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_rec;
end;
$$;

revoke all on function early_years.amend_accident_report(uuid, text, text) from public, anon;
grant execute on function early_years.amend_accident_report(uuid, text, text) to authenticated;

create or replace function early_years.amend_child_observation(
  p_observation_id uuid,
  p_reason text,
  p_note text
)
returns early_years.child_observations
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_rec early_years.child_observations;
  v_entry jsonb;
begin
  if not core.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only signed-in nursery staff can amend an observation.'
      using errcode = '42501';
  end if;

  if length(btrim(coalesce(p_reason, ''))) < 3 then
    raise exception 'Please enter a brief reason for the amendment (at least 3 characters).'
      using errcode = '22023';
  end if;

  if length(btrim(coalesce(p_note, ''))) < 3 then
    raise exception 'Please enter the correction or additional details.'
      using errcode = '22023';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Staff')
  into v_actor
  from core.profiles
  where id = v_uid;

  select * into v_rec
  from early_years.child_observations
  where id = p_observation_id and setting_id = v_setting
  for update;

  if not found then
    raise exception 'Observation not found in your setting.'
      using errcode = 'P0002';
  end if;

  v_entry := jsonb_build_object(
    'id', gen_random_uuid()::text,
    'at', now(),
    'by_user_id', v_uid::text,
    'by_name', v_actor,
    'reason', btrim(p_reason),
    'note', btrim(p_note)
  );

  update early_years.child_observations
  set amendments = coalesce(amendments, '[]'::jsonb) || jsonb_build_array(v_entry)
  where id = v_rec.id
  returning * into v_rec;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Learning',
    format('Amended observation (%s, original preserved): %s', coalesce(v_rec.developmental_area, 'ITMP'), btrim(p_reason)),
    'EYFS 2026 Statutory Framework',
    md5(v_setting::text || '|' || v_rec.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_rec;
end;
$$;

revoke all on function early_years.amend_child_observation(uuid, text, text) from public, anon;
grant execute on function early_years.amend_child_observation(uuid, text, text) to authenticated;

create or replace function early_years.mark_accident_ofsted_notified(
  p_accident_id uuid,
  p_reference text default null
)
returns early_years.accident_reports
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_rec early_years.accident_reports;
begin
  if not core.apcare_is_manager() or v_uid is null or v_setting is null then
    raise exception 'Only a Manager, DSL, or Site Owner can record an Ofsted notification.'
      using errcode = '42501';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Manager')
  into v_actor
  from core.profiles
  where id = v_uid;

  update early_years.accident_reports
  set
    ofsted_notifiable = true,
    ofsted_notified_at = now(),
    ofsted_notified_by = v_actor,
    ofsted_reference = nullif(btrim(coalesce(p_reference, '')), '')
  where id = p_accident_id and setting_id = v_setting
  returning * into v_rec;

  if not found then
    raise exception 'Accident report not found in your setting.'
      using errcode = 'P0002';
  end if;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Compliance',
    format('Recorded Ofsted notification for %s%s', coalesce(v_rec.child_label, 'child'), case when v_rec.ofsted_reference is not null then ' (Ref: ' || v_rec.ofsted_reference || ')' else '' end),
    'EYFS 2026 para 3.60',
    md5(v_setting::text || '|' || v_rec.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_rec;
end;
$$;

revoke all on function early_years.mark_accident_ofsted_notified(uuid, text) from public, anon;
grant execute on function early_years.mark_accident_ofsted_notified(uuid, text) to authenticated;

-- ----------------------------------------------------------------------------
-- 5. 5.4: First Aider at Mealtimes (EYFS 2026 para 3.67)
-- ----------------------------------------------------------------------------
create table if not exists early_years.mealtime_pfa_checks (
  id uuid primary key default gen_random_uuid(),
  setting_id uuid not null references core.settings(id) on delete cascade,
  room_id uuid references core.rooms(id) on delete set null,
  room_name text,
  meal_date date not null default ((now() at time zone 'Europe/London')::date),
  meal_slot text not null,
  first_aider_scr_id uuid references core.scr_entries(id) on delete set null,
  first_aider_name text not null,
  pfa_verified boolean not null default true,
  confirmed_by_user_id uuid references auth.users(id) on delete set null,
  confirmed_by_name text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_mealtime_pfa_setting_date
  on early_years.mealtime_pfa_checks (setting_id, meal_date desc, created_at desc);

alter table early_years.mealtime_pfa_checks enable row level security;

drop policy if exists apcare_limit on early_years.mealtime_pfa_checks;
create policy apcare_limit
  on early_years.mealtime_pfa_checks
  as restrictive
  for all
  to authenticated
  using ((select core.apcare_is_staff()) and setting_id = (select core.apcare_setting_id()))
  with check ((select core.apcare_is_staff()) and setting_id = (select core.apcare_setting_id()));

drop policy if exists mealtime_pfa_staff_all on early_years.mealtime_pfa_checks;
create policy mealtime_pfa_staff_all
  on early_years.mealtime_pfa_checks
  for all
  to authenticated
  using (setting_id = core.apcare_setting_id())
  with check (setting_id = core.apcare_setting_id());

revoke all on table early_years.mealtime_pfa_checks from public, anon, authenticated;
grant select, insert, update on table early_years.mealtime_pfa_checks to authenticated;

-- ----------------------------------------------------------------------------
-- 6. 5.5: Outings & Risk Assessments (EYFS 2026 para 3.74–3.75)
-- ----------------------------------------------------------------------------
create table if not exists early_years.outing_records (
  id uuid primary key default gen_random_uuid(),
  setting_id uuid not null references core.settings(id) on delete cascade,
  destination text not null,
  outing_date date not null default ((now() at time zone 'Europe/London')::date),
  departure_time text,
  expected_return_time text,
  returned_at timestamptz,
  lead_staff_name text not null,
  staff_names text[] not null default '{}',
  child_ids uuid[] not null default '{}',
  child_labels text[] not null default '{}',
  pfa_holder_name text not null,
  risk_assessment_completed boolean not null default false,
  hazards_and_controls text not null,
  emergency_kit_checked boolean not null default false,
  parent_consent_checked boolean not null default false,
  headcount_out integer not null default 0,
  headcount_return integer,
  status text not null default 'Out' check (status in ('Planned', 'Out', 'Returned')),
  created_by_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_outing_records_setting_date
  on early_years.outing_records (setting_id, outing_date desc, created_at desc);

alter table early_years.outing_records enable row level security;

drop policy if exists apcare_limit on early_years.outing_records;
create policy apcare_limit
  on early_years.outing_records
  as restrictive
  for all
  to authenticated
  using ((select core.apcare_is_staff()) and setting_id = (select core.apcare_setting_id()))
  with check ((select core.apcare_is_staff()) and setting_id = (select core.apcare_setting_id()));

drop policy if exists outing_records_staff_all on early_years.outing_records;
create policy outing_records_staff_all
  on early_years.outing_records
  for all
  to authenticated
  using (setting_id = core.apcare_setting_id())
  with check (setting_id = core.apcare_setting_id());

revoke all on table early_years.outing_records from public, anon, authenticated;
grant select, insert, update on table early_years.outing_records to authenticated;

-- ----------------------------------------------------------------------------
-- 7. 5.6 & 5.7: Nursery User Invitations & Roles Within a Nursery
-- ----------------------------------------------------------------------------
create table if not exists core.setting_invitations (
  id uuid primary key default gen_random_uuid(),
  setting_id uuid not null references core.settings(id) on delete cascade,
  email text not null,
  full_name text not null,
  role text not null check (role in ('setting_manager_dsl', 'manager', 'floor_practitioner', 'parent')),
  child_id uuid references early_years.children(id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'revoked')),
  invited_by_user_id uuid references auth.users(id) on delete set null,
  invited_by_name text,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create index if not exists idx_setting_invitations_setting
  on core.setting_invitations (setting_id, created_at desc);

alter table core.setting_invitations enable row level security;

drop policy if exists apcare_limit on core.setting_invitations;
create policy apcare_limit
  on core.setting_invitations
  as restrictive
  for all
  to authenticated
  using ((select core.apcare_is_manager()) and setting_id = (select core.apcare_setting_id()))
  with check ((select core.apcare_is_manager()) and setting_id = (select core.apcare_setting_id()));

drop policy if exists setting_invitations_manager_all on core.setting_invitations;
create policy setting_invitations_manager_all
  on core.setting_invitations
  for all
  to authenticated
  using (setting_id = core.apcare_setting_id() and core.apcare_is_manager())
  with check (setting_id = core.apcare_setting_id() and core.apcare_is_manager());

revoke all on table core.setting_invitations from public, anon, authenticated;
grant select, insert, update on table core.setting_invitations to authenticated;

create or replace function core.list_setting_members()
returns table (
  id uuid,
  full_name text,
  email text,
  role text
)
language sql
stable
security definer
set search_path = core, early_years, extensions
as $$
  select
    p.id,
    coalesce(nullif(btrim(p.full_name), ''), nullif(btrim(p.email), ''), 'User') as full_name,
    p.email,
    p.role::text as role
  from core.profiles p
  where (select core.apcare_is_manager())
    and p.setting_id = (select core.apcare_setting_id())
  order by
    case p.role::text
      when 'site_owner' then 1
      when 'setting_manager_dsl' then 2
      when 'manager' then 3
      when 'floor_practitioner' then 4
      when 'parent' then 5
      else 6
    end,
    full_name;
$$;

revoke all on function core.list_setting_members() from public, anon;
grant execute on function core.list_setting_members() to authenticated;

create or replace function core.update_setting_member_role(
  p_user_id uuid,
  p_role text
)
returns jsonb
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_caller_role text := core.apcare_user_role();
  v_actor text;
  v_target record;
  v_dsl_owners int;
begin
  if v_caller_role not in ('site_owner', 'setting_manager_dsl') or v_uid is null or v_setting is null then
    raise exception 'Only the Site Owner or Designated Safeguarding Lead can change nursery roles.'
      using errcode = '42501';
  end if;

  if p_role not in ('setting_manager_dsl', 'manager', 'floor_practitioner', 'parent') then
    raise exception 'Invalid nursery role. Choose DSL/Manager, Manager, Floor Practitioner, or Parent.'
      using errcode = '22023';
  end if;

  select id, full_name, email, role::text as current_role
  into v_target
  from core.profiles
  where id = p_user_id and setting_id = v_setting
  for update;

  if not found then
    raise exception 'Account not found in your nursery.'
      using errcode = 'P0002';
  end if;

  if v_target.current_role = 'site_owner' then
    raise exception 'The Site Owner role cannot be changed from this screen.'
      using errcode = '42501';
  end if;

  if v_target.current_role = 'setting_manager_dsl' and p_role <> 'setting_manager_dsl' then
    select count(*) into v_dsl_owners
    from core.profiles
    where setting_id = v_setting
      and role::text in ('site_owner', 'setting_manager_dsl')
      and id <> p_user_id;

    if v_dsl_owners < 1 then
      raise exception 'At least one Site Owner or DSL must remain assigned to the nursery.'
        using errcode = '42501';
    end if;
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Manager')
  into v_actor
  from core.profiles
  where id = v_uid;

  update core.profiles
  set role = p_role::core.user_role
  where id = p_user_id and setting_id = v_setting;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Team',
    format('Changed nursery role for %s from %s to %s', coalesce(v_target.full_name, v_target.email, p_user_id::text), v_target.current_role, p_role),
    'UK GDPR / Setting Access Control',
    md5(v_setting::text || '|' || p_user_id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return jsonb_build_object(
    'id', p_user_id,
    'full_name', v_target.full_name,
    'email', v_target.email,
    'role', p_role
  );
end;
$$;

revoke all on function core.update_setting_member_role(uuid, text) from public, anon;
grant execute on function core.update_setting_member_role(uuid, text) to authenticated;

create or replace function core.create_setting_invitation(
  p_email text,
  p_full_name text,
  p_role text,
  p_child_id uuid default null
)
returns core.setting_invitations
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_caller_role text := core.apcare_user_role();
  v_actor text;
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_name text := btrim(coalesce(p_full_name, ''));
  v_inv core.setting_invitations;
begin
  if not core.apcare_is_manager() or v_uid is null or v_setting is null then
    raise exception 'Only a Manager, DSL, or Site Owner can invite users.'
      using errcode = '42501';
  end if;

  if v_email = '' or position('@' in v_email) < 2 then
    raise exception 'Please enter a valid email address.'
      using errcode = '22023';
  end if;

  if v_name = '' then
    raise exception 'Please enter the invited person''s full name.'
      using errcode = '22023';
  end if;

  if p_role not in ('setting_manager_dsl', 'manager', 'floor_practitioner', 'parent') then
    raise exception 'Invalid role for invitation.'
      using errcode = '22023';
  end if;

  if p_role = 'setting_manager_dsl' and v_caller_role not in ('site_owner', 'setting_manager_dsl') then
    raise exception 'Only the Site Owner or DSL can invite another DSL.'
      using errcode = '42501';
  end if;

  if p_child_id is not null then
    if not exists (
      select 1 from early_years.children
      where id = p_child_id and setting_id = v_setting
    ) then
      raise exception 'Selected child does not belong to this setting.'
        using errcode = '42501';
    end if;
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Manager')
  into v_actor
  from core.profiles
  where id = v_uid;

  insert into core.setting_invitations (
    setting_id, email, full_name, role, child_id, status, invited_by_user_id, invited_by_name
  ) values (
    v_setting, v_email, v_name, p_role, case when p_role = 'parent' then p_child_id else null end,
    'pending', v_uid, v_actor
  )
  returning * into v_inv;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Team',
    format('Invited %s (%s) as %s', v_name, v_email, p_role),
    'UK GDPR / Setting Access Control',
    md5(v_setting::text || '|' || v_inv.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_inv;
end;
$$;

revoke all on function core.create_setting_invitation(text, text, text, uuid) from public, anon;
grant execute on function core.create_setting_invitation(text, text, text, uuid) to authenticated;

create or replace function core.revoke_setting_invitation(
  p_invite_id uuid
)
returns core.setting_invitations
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_inv core.setting_invitations;
begin
  if not core.apcare_is_manager() or v_uid is null or v_setting is null then
    raise exception 'Only a Manager, DSL, or Site Owner can revoke invitations.'
      using errcode = '42501';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Manager')
  into v_actor
  from core.profiles
  where id = v_uid;

  update core.setting_invitations
  set status = 'revoked', revoked_at = now()
  where id = p_invite_id and setting_id = v_setting and status = 'pending'
  returning * into v_inv;

  if not found then
    raise exception 'Pending invitation not found in your setting.'
      using errcode = 'P0002';
  end if;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Team',
    format('Revoked invitation for %s (%s)', v_inv.full_name, v_inv.email),
    'UK GDPR / Setting Access Control',
    md5(v_setting::text || '|' || v_inv.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_inv;
end;
$$;

revoke all on function core.revoke_setting_invitation(uuid) from public, anon;
grant execute on function core.revoke_setting_invitation(uuid) to authenticated;

-- ----------------------------------------------------------------------------
-- 8. 5.9: Restore Archived Child RPC (Manager / DSL / Site Owner only)
-- ----------------------------------------------------------------------------
create or replace function early_years.restore_archived_child(
  p_child_id uuid
)
returns early_years.children
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_child early_years.children;
begin
  if not core.apcare_is_manager() or v_uid is null or v_setting is null then
    raise exception 'Only a Manager, DSL, or Site Owner can restore an archived child.'
      using errcode = '42501';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Manager')
  into v_actor
  from core.profiles
  where id = v_uid;

  update early_years.children
  set archived = false
  where id = p_child_id and setting_id = v_setting and coalesce(archived, false) = true
  returning * into v_child;

  if not found then
    raise exception 'Archived child not found in your setting.'
      using errcode = 'P0002';
  end if;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Enrolment',
    format('Restored archived child %s %s to active register', v_child.first_name, v_child.last_name),
    'EYFS 2026 Statutory Framework',
    md5(v_setting::text || '|' || v_child.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_child;
end;
$$;

revoke all on function early_years.restore_archived_child(uuid) from public, anon;
grant execute on function early_years.restore_archived_child(uuid) to authenticated;
