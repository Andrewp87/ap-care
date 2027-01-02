-- ============================================================================
-- Sapling by AP Care — Tier 1 Pilot Operational Pack Migration
-- 1) Photos (respecting child photo_consent), Body Maps & SCR Certificates
--    + Private Supabase Storage buckets (`child-media`, `scr-documents`) & RLS
-- 2) Alerts Centre, Alert Acknowledgements & Ready-to-Connect Email Outbox
-- 3) Weekly Child Booking Patterns & Room Capacity / EYFS Ratio Forecast
--
-- Schema security guarantees (verified by checks/database-check-schemas.sql):
-- - RLS enabled on every table in core & early_years
-- - RESTRICTIVE `apcare_limit` policy on every new table
-- - Zero DELETE / TRUNCATE grants for anon or authenticated + prevent_delete trigger
-- - Fixed search_path on every SECURITY DEFINER function, zero public. refs
-- - Idempotent & replays cleanly on empty Postgres (storage block guarded)
-- ============================================================================

begin;

-- ============================================================================
-- 1. PHOTOS, BODY MAPS & SCR DOCUMENT UPLOADS
-- ============================================================================

-- 1a. Explicit UK GDPR opt-in photo consent on children (defaults false)
alter table early_years.children
  add column if not exists photo_consent boolean not null default false,
  add column if not exists photo_consent_updated_at timestamptz,
  add column if not exists photo_consent_updated_by text;

-- 1b. Body map marks & existing-injury flag on accident_reports
alter table early_years.accident_reports
  add column if not exists body_map_marks jsonb not null default '[]'::jsonb,
  add column if not exists is_existing_injury boolean not null default false;

-- 1c. Private storage media path on observations & daily_logs
alter table early_years.child_observations
  add column if not exists media_path text,
  add column if not exists media_mime text;

alter table early_years.daily_logs
  add column if not exists media_path text,
  add column if not exists media_mime text,
  add column if not exists media_caption text;

-- 1d. Private SCR certificate paths on core.scr_entries (Manager/DSL-only)
alter table core.scr_entries
  add column if not exists dbs_certificate_path text,
  add column if not exists dbs_certificate_name text,
  add column if not exists pfa_certificate_path text,
  add column if not exists pfa_certificate_name text;

-- 1e. DB guard: block storing a child photo if photo_consent is NOT true
create or replace function early_years.apcare_guard_child_media_consent()
returns trigger
language plpgsql
security definer
set search_path = core, early_years, auth, pg_temp
as $$
declare
  v_consent boolean;
  v_setting uuid;
begin
  if new.media_path is null or btrim(new.media_path) = '' then
    return new;
  end if;

  -- Enforce setting-scoped storage path: <setting_id>/<child_id>/...
  v_setting := coalesce(new.setting_id, core.apcare_setting_id());
  if v_setting is not null and split_part(new.media_path, '/', 1) <> v_setting::text then
    raise exception 'Photo path must belong to the active nursery setting.';
  end if;

  if new.child_id is null then
    raise exception 'A child must be selected before attaching a photo.';
  end if;

  select c.photo_consent
    into v_consent
    from early_years.children c
   where c.id = new.child_id
     and c.setting_id = v_setting;

  if not coalesce(v_consent, false) then
    raise exception 'Photo upload blocked: this child does not have parent photo consent recorded on their profile (UK GDPR).';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_child_obs_media_consent on early_years.child_observations;
create trigger trg_guard_child_obs_media_consent
  before insert or update of media_path, child_id on early_years.child_observations
  for each row
  execute function early_years.apcare_guard_child_media_consent();

drop trigger if exists trg_guard_daily_logs_media_consent on early_years.daily_logs;
create trigger trg_guard_daily_logs_media_consent
  before insert or update of media_path, child_id on early_years.daily_logs
  for each row
  execute function early_years.apcare_guard_child_media_consent();

-- 1f. DB guard: validate body_map_marks is a JSON array on accident_reports
create or replace function early_years.apcare_guard_accident_body_map()
returns trigger
language plpgsql
security definer
set search_path = core, early_years, auth, pg_temp
as $$
begin
  if new.body_map_marks is null then
    new.body_map_marks := '[]'::jsonb;
  elsif jsonb_typeof(new.body_map_marks) <> 'array' then
    raise exception 'body_map_marks must be a JSON array.';
  elsif jsonb_array_length(new.body_map_marks) > 40 then
    raise exception 'A body map cannot contain more than 40 injury markers.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_accident_body_map on early_years.accident_reports;
create trigger trg_guard_accident_body_map
  before insert or update of body_map_marks on early_years.accident_reports
  for each row
  execute function early_years.apcare_guard_accident_body_map();

-- 1g. Private Supabase Storage buckets & strict RLS (guarded so plain Postgres replays cleanly)
do $$
begin
  if to_regclass('storage.buckets') is not null and to_regclass('storage.objects') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'child-media',
      'child-media',
      false,
      10485760,
      array['image/jpeg', 'image/png', 'image/webp']
    )
    on conflict (id) do update
      set public = false,
          file_size_limit = 10485760,
          allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'scr-documents',
      'scr-documents',
      false,
      10485760,
      array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
    )
    on conflict (id) do update
      set public = false,
          file_size_limit = 10485760,
          allowed_mime_types = array['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];

    -- child-media: staff in same setting can upload & view; linked parents can view ONLY if photo_consent = true
    execute 'drop policy if exists apcare_child_media_staff_select on storage.objects';
    execute $pol$
      create policy apcare_child_media_staff_select
      on storage.objects for select to authenticated
      using (
        bucket_id = 'child-media'
        and core.apcare_is_staff()
        and (storage.foldername(name))[1] = core.apcare_setting_id()::text
      )
    $pol$;

    execute 'drop policy if exists apcare_child_media_staff_insert on storage.objects';
    execute $pol$
      create policy apcare_child_media_staff_insert
      on storage.objects for insert to authenticated
      with check (
        bucket_id = 'child-media'
        and core.apcare_is_staff()
        and (storage.foldername(name))[1] = core.apcare_setting_id()::text
        and exists (
          select 1 from early_years.children c
          where c.id::text = (storage.foldername(name))[2]
            and c.setting_id = core.apcare_setting_id()
            and coalesce(c.photo_consent, false) = true
        )
      )
    $pol$;

    execute 'drop policy if exists apcare_child_media_parent_select on storage.objects';
    execute $pol$
      create policy apcare_child_media_parent_select
      on storage.objects for select to authenticated
      using (
        bucket_id = 'child-media'
        and core.apcare_is_parent()
        and (storage.foldername(name))[1] = core.apcare_setting_id()::text
        and exists (
          select 1 from early_years.children c
          where c.id::text = (storage.foldername(name))[2]
            and c.setting_id = core.apcare_setting_id()
            and coalesce(c.photo_consent, false) = true
            and early_years.apcare_parent_can_access_child(c.id)
        )
      )
    $pol$;

    -- scr-documents: Managers, DSLs & Site Owners ONLY (zero access for ordinary staff or parents)
    execute 'drop policy if exists apcare_scr_docs_manager_select on storage.objects';
    execute $pol$
      create policy apcare_scr_docs_manager_select
      on storage.objects for select to authenticated
      using (
        bucket_id = 'scr-documents'
        and core.apcare_is_manager()
        and (storage.foldername(name))[1] = core.apcare_setting_id()::text
      )
    $pol$;

    execute 'drop policy if exists apcare_scr_docs_manager_insert on storage.objects';
    execute $pol$
      create policy apcare_scr_docs_manager_insert
      on storage.objects for insert to authenticated
      with check (
        bucket_id = 'scr-documents'
        and core.apcare_is_manager()
        and (storage.foldername(name))[1] = core.apcare_setting_id()::text
      )
    $pol$;
  end if;
end $$;


-- ============================================================================
-- 2. IN-APP ALERTS, ACKNOWLEDGEMENTS & READY-TO-CONNECT EMAIL OUTBOX
-- ============================================================================

-- 2a. Setting-level email notification preferences
alter table core.settings
  add column if not exists email_notifications_enabled boolean not null default true,
  add column if not exists email_notify_accidents boolean not null default true,
  add column if not exists email_notify_medications boolean not null default true,
  add column if not exists email_notify_invoices boolean not null default true,
  add column if not exists email_notify_messages boolean not null default true,
  add column if not exists email_notify_expiries boolean not null default true,
  add column if not exists email_sender_status text not null default 'not_configured';

-- 2b. core.email_outbox (immutable audit trail — never deleted)
create table if not exists core.email_outbox (
  id uuid primary key default gen_random_uuid(),
  setting_id uuid not null references core.settings(id),
  event_type text not null check (
    event_type in (
      'invite',
      'accident_alert',
      'medication_alert',
      'invoice_issued',
      'message_alert',
      'expiry_reminder'
    )
  ),
  recipient_email text not null,
  recipient_name text,
  recipient_role text,
  subject text not null,
  body_text text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed', 'cancelled')),
  provider text not null default 'pending_setup',
  provider_message_id text,
  error_message text,
  related_table text,
  related_id text,
  dedupe_key text,
  created_by uuid,
  created_by_name text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists idx_email_outbox_setting_created
  on core.email_outbox (setting_id, created_at desc);

create index if not exists idx_email_outbox_status
  on core.email_outbox (status, created_at asc);

alter table core.email_outbox enable row level security;

drop policy if exists apcare_limit on core.email_outbox;
create policy apcare_limit on core.email_outbox
  as restrictive for all to authenticated
  using (setting_id = core.apcare_setting_id())
  with check (setting_id = core.apcare_setting_id());

drop policy if exists email_outbox_staff_select on core.email_outbox;
create policy email_outbox_staff_select on core.email_outbox
  for select to authenticated
  using (core.apcare_is_staff());

drop policy if exists email_outbox_staff_insert on core.email_outbox;
create policy email_outbox_staff_insert on core.email_outbox
  for insert to authenticated
  with check (core.apcare_is_staff());

drop policy if exists email_outbox_manager_update on core.email_outbox;
create policy email_outbox_manager_update on core.email_outbox
  for update to authenticated
  using (core.apcare_is_manager())
  with check (core.apcare_is_manager());

revoke all on core.email_outbox from anon;
revoke delete, truncate on core.email_outbox from anon, authenticated;
grant select, insert, update on core.email_outbox to authenticated;

drop trigger if exists trg_prevent_delete_email_outbox on core.email_outbox;
create trigger trg_prevent_delete_email_outbox
  before delete on core.email_outbox
  for each row execute function core.apcare_prevent_delete();

-- 2c. core.alert_acknowledgements (audit trail of acknowledged/snoozed alerts)
create table if not exists core.alert_acknowledgements (
  id uuid primary key default gen_random_uuid(),
  setting_id uuid not null references core.settings(id),
  alert_key text not null,
  category text not null default 'compliance',
  acknowledged_by uuid,
  acknowledged_by_name text not null,
  acknowledged_at timestamptz not null default now(),
  snooze_until date,
  note text
);

create index if not exists idx_alert_ack_setting_key
  on core.alert_acknowledgements (setting_id, alert_key, acknowledged_at desc);

alter table core.alert_acknowledgements enable row level security;

drop policy if exists apcare_limit on core.alert_acknowledgements;
create policy apcare_limit on core.alert_acknowledgements
  as restrictive for all to authenticated
  using (setting_id = core.apcare_setting_id())
  with check (setting_id = core.apcare_setting_id());

drop policy if exists alert_ack_staff_select on core.alert_acknowledgements;
create policy alert_ack_staff_select on core.alert_acknowledgements
  for select to authenticated
  using (core.apcare_is_staff());

drop policy if exists alert_ack_staff_insert on core.alert_acknowledgements;
create policy alert_ack_staff_insert on core.alert_acknowledgements
  for insert to authenticated
  with check (core.apcare_is_staff());

revoke all on core.alert_acknowledgements from anon;
revoke delete, truncate on core.alert_acknowledgements from anon, authenticated;
grant select, insert, update on core.alert_acknowledgements to authenticated;

drop trigger if exists trg_prevent_delete_alert_ack on core.alert_acknowledgements;
create trigger trg_prevent_delete_alert_ack
  before delete on core.alert_acknowledgements
  for each row execute function core.apcare_prevent_delete();

-- 2d. RPC: queue_email_notification (deduped, checks setting preferences)
create or replace function core.queue_email_notification(
  p_event_type text,
  p_recipient_email text,
  p_recipient_name text default null,
  p_recipient_role text default null,
  p_subject text default '',
  p_body_text text default '',
  p_payload jsonb default '{}'::jsonb,
  p_related_table text default null,
  p_related_id text default null,
  p_dedupe_key text default null
)
returns jsonb
language plpgsql
security definer
set search_path = core, early_years, auth, pg_temp
as $$
declare
  v_setting_id uuid := core.apcare_setting_id();
  v_setting core.settings%rowtype;
  v_actor_name text;
  v_email text := lower(btrim(coalesce(p_recipient_email, '')));
  v_existing core.email_outbox%rowtype;
  v_created core.email_outbox%rowtype;
begin
  if not core.apcare_is_staff() or v_setting_id is null then
    raise exception 'Only nursery staff can queue notifications.';
  end if;

  if v_email = '' or position('@' in v_email) < 2 then
    raise exception 'A valid recipient email address is required.';
  end if;

  if btrim(coalesce(p_subject, '')) = '' or btrim(coalesce(p_body_text, '')) = '' then
    raise exception 'Notification subject and message body are required.';
  end if;

  select * into v_setting from core.settings where id = v_setting_id;
  if not coalesce(v_setting.email_notifications_enabled, true) then
    return jsonb_build_object('ok', true, 'skipped', true, 'reason', 'email_notifications_disabled');
  end if;

  if (p_event_type = 'accident_alert' and not coalesce(v_setting.email_notify_accidents, true))
     or (p_event_type = 'medication_alert' and not coalesce(v_setting.email_notify_medications, true))
     or (p_event_type = 'invoice_issued' and not coalesce(v_setting.email_notify_invoices, true))
     or (p_event_type = 'message_alert' and not coalesce(v_setting.email_notify_messages, true))
     or (p_event_type = 'expiry_reminder' and not coalesce(v_setting.email_notify_expiries, true)) then
    return jsonb_build_object('ok', true, 'skipped', true, 'reason', 'event_type_disabled');
  end if;

  -- Prevent duplicate queueing for the same dedupe_key on the same UK calendar day
  if p_dedupe_key is not null and btrim(p_dedupe_key) <> '' then
    select * into v_existing
      from core.email_outbox
     where setting_id = v_setting_id
       and dedupe_key = btrim(p_dedupe_key)
       and status in ('queued', 'sent')
       and (created_at at time zone 'Europe/London')::date = (now() at time zone 'Europe/London')::date
     order by created_at desc
     limit 1;
    if found then
      return jsonb_build_object('ok', true, 'duplicate', true, 'row', to_jsonb(v_existing));
    end if;
  end if;

  select coalesce(full_name, email, 'Staff')
    into v_actor_name
    from core.profiles
   where id = auth.uid();

  insert into core.email_outbox (
    setting_id, event_type, recipient_email, recipient_name, recipient_role,
    subject, body_text, payload, status, provider,
    related_table, related_id, dedupe_key, created_by, created_by_name
  ) values (
    v_setting_id,
    p_event_type,
    v_email,
    nullif(btrim(coalesce(p_recipient_name, '')), ''),
    nullif(btrim(coalesce(p_recipient_role, '')), ''),
    btrim(p_subject),
    btrim(p_body_text),
    coalesce(p_payload, '{}'::jsonb),
    'queued',
    case when coalesce(v_setting.email_sender_status, 'not_configured') = 'connected' then 'resend' else 'pending_setup' end,
    nullif(btrim(coalesce(p_related_table, '')), ''),
    nullif(btrim(coalesce(p_related_id, '')), ''),
    nullif(btrim(coalesce(p_dedupe_key, '')), ''),
    auth.uid(),
    coalesce(v_actor_name, 'Staff')
  )
  returning * into v_created;

  return jsonb_build_object('ok', true, 'row', to_jsonb(v_created));
end;
$$;

revoke all on function core.queue_email_notification(text, text, text, text, text, text, jsonb, text, text, text) from public, anon;
grant execute on function core.queue_email_notification(text, text, text, text, text, text, jsonb, text, text, text) to authenticated;

-- 2e. RPC: acknowledge_alert
create or replace function core.acknowledge_alert(
  p_alert_key text,
  p_category text default 'compliance',
  p_snooze_days integer default 7,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = core, early_years, auth, pg_temp
as $$
declare
  v_setting_id uuid := core.apcare_setting_id();
  v_actor_name text;
  v_snooze date;
  v_row core.alert_acknowledgements%rowtype;
begin
  if not core.apcare_is_staff() or v_setting_id is null then
    raise exception 'Only nursery staff can acknowledge alerts.';
  end if;
  if btrim(coalesce(p_alert_key, '')) = '' then
    raise exception 'Alert key is required.';
  end if;

  select coalesce(full_name, email, 'Staff')
    into v_actor_name
    from core.profiles
   where id = auth.uid();

  v_snooze := ((now() at time zone 'Europe/London')::date + greatest(1, least(coalesce(p_snooze_days, 7), 90)));

  insert into core.alert_acknowledgements (
    setting_id, alert_key, category, acknowledged_by, acknowledged_by_name, snooze_until, note
  ) values (
    v_setting_id,
    btrim(p_alert_key),
    coalesce(nullif(btrim(p_category), ''), 'compliance'),
    auth.uid(),
    coalesce(v_actor_name, 'Staff'),
    v_snooze,
    nullif(btrim(coalesce(p_note, '')), '')
  )
  returning * into v_row;

  return to_jsonb(v_row);
end;
$$;

revoke all on function core.acknowledge_alert(text, text, integer, text) from public, anon;
grant execute on function core.acknowledge_alert(text, text, integer, text) to authenticated;

-- 2f. RPC: update_setting_email_prefs (Managers/DSLs/Site Owners only)
create or replace function core.update_setting_email_prefs(
  p_enabled boolean,
  p_accidents boolean,
  p_medications boolean,
  p_invoices boolean,
  p_messages boolean,
  p_expiries boolean
)
returns jsonb
language plpgsql
security definer
set search_path = core, early_years, auth, pg_temp
as $$
declare
  v_setting_id uuid := core.apcare_setting_id();
  v_row core.settings%rowtype;
begin
  if not core.apcare_is_manager() or v_setting_id is null then
    raise exception 'Only a Manager, DSL, or Site Owner can update email notification preferences.';
  end if;

  update core.settings
     set email_notifications_enabled = coalesce(p_enabled, true),
         email_notify_accidents = coalesce(p_accidents, true),
         email_notify_medications = coalesce(p_medications, true),
         email_notify_invoices = coalesce(p_invoices, true),
         email_notify_messages = coalesce(p_messages, true),
         email_notify_expiries = coalesce(p_expiries, true)
   where id = v_setting_id
   returning * into v_row;

  return to_jsonb(v_row);
end;
$$;

revoke all on function core.update_setting_email_prefs(boolean, boolean, boolean, boolean, boolean, boolean) from public, anon;
grant execute on function core.update_setting_email_prefs(boolean, boolean, boolean, boolean, boolean, boolean) to authenticated;


-- ============================================================================
-- 3. WEEKLY CHILD BOOKING PATTERNS & ROOM CAPACITY / RATIO FORECAST
-- ============================================================================

-- 3a. Optional registered room capacity on core.rooms
alter table core.rooms
  add column if not exists max_capacity integer;

-- 3b. RPC: update_room_capacity (Managers/DSLs/Site Owners only)
create or replace function core.update_room_capacity(
  p_room_id uuid,
  p_max_capacity integer
)
returns jsonb
language plpgsql
security definer
set search_path = core, early_years, auth, pg_temp
as $$
declare
  v_setting_id uuid := core.apcare_setting_id();
  v_row core.rooms%rowtype;
begin
  if not core.apcare_is_manager() or v_setting_id is null then
    raise exception 'Only a Manager, DSL, or Site Owner can update room capacity.';
  end if;
  if p_max_capacity is not null and (p_max_capacity < 1 or p_max_capacity > 200) then
    raise exception 'Room capacity must be between 1 and 200 children.';
  end if;

  update core.rooms
     set max_capacity = p_max_capacity
   where id = p_room_id
     and setting_id = v_setting_id
   returning * into v_row;

  if not found then
    raise exception 'Room not found for this setting.';
  end if;

  return to_jsonb(v_row);
end;
$$;

revoke all on function core.update_room_capacity(uuid, integer) from public, anon;
grant execute on function core.update_room_capacity(uuid, integer) to authenticated;

-- 3c. early_years.child_booking_patterns (zero-delete history via is_active + effective_to)
create table if not exists early_years.child_booking_patterns (
  id uuid primary key default gen_random_uuid(),
  setting_id uuid not null references core.settings(id),
  child_id uuid not null references early_years.children(id),
  day_of_week smallint not null check (day_of_week between 1 and 5),
  session_type text not null check (session_type in ('full_day', 'morning', 'afternoon', 'custom')),
  start_time time not null default '08:00',
  end_time time not null default '18:00',
  effective_from date not null default current_date,
  effective_to date,
  funded_hours_flag boolean not null default false,
  notes text,
  is_active boolean not null default true,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_time > start_time)
);

create index if not exists idx_booking_patterns_setting_active
  on early_years.child_booking_patterns (setting_id, is_active, child_id, day_of_week);

create unique index if not exists uq_booking_patterns_active_child_day
  on early_years.child_booking_patterns (setting_id, child_id, day_of_week)
  where is_active = true;

alter table early_years.child_booking_patterns enable row level security;

drop policy if exists apcare_limit on early_years.child_booking_patterns;
create policy apcare_limit on early_years.child_booking_patterns
  as restrictive for all to authenticated
  using (setting_id = core.apcare_setting_id())
  with check (setting_id = core.apcare_setting_id());

drop policy if exists booking_patterns_staff_select on early_years.child_booking_patterns;
create policy booking_patterns_staff_select on early_years.child_booking_patterns
  for select to authenticated
  using (core.apcare_is_staff());

drop policy if exists booking_patterns_staff_insert on early_years.child_booking_patterns;
create policy booking_patterns_staff_insert on early_years.child_booking_patterns
  for insert to authenticated
  with check (core.apcare_is_staff());

drop policy if exists booking_patterns_staff_update on early_years.child_booking_patterns;
create policy booking_patterns_staff_update on early_years.child_booking_patterns
  for update to authenticated
  using (core.apcare_is_staff())
  with check (core.apcare_is_staff());

drop policy if exists booking_patterns_parent_select on early_years.child_booking_patterns;
create policy booking_patterns_parent_select on early_years.child_booking_patterns
  for select to authenticated
  using (
    core.apcare_is_parent()
    and is_active = true
    and early_years.apcare_parent_can_access_child(child_id)
  );

revoke all on early_years.child_booking_patterns from anon;
revoke delete, truncate on early_years.child_booking_patterns from anon, authenticated;
grant select, insert, update on early_years.child_booking_patterns to authenticated;

drop trigger if exists trg_prevent_delete_booking_patterns on early_years.child_booking_patterns;
create trigger trg_prevent_delete_booking_patterns
  before delete on early_years.child_booking_patterns
  for each row execute function core.apcare_prevent_delete();

-- 3d. RPC: save_child_weekly_pattern (archives old active rows, inserts new rows, syncs children.expected_days)
create or replace function early_years.save_child_weekly_pattern(
  p_child_id uuid,
  p_sessions jsonb,
  p_effective_from date default null
)
returns jsonb
language plpgsql
security definer
set search_path = core, early_years, auth, pg_temp
as $$
declare
  v_setting_id uuid := core.apcare_setting_id();
  v_today_uk date := (now() at time zone 'Europe/London')::date;
  v_eff date := coalesce(p_effective_from, v_today_uk);
  v_item jsonb;
  v_day smallint;
  v_type text;
  v_start time;
  v_end time;
  v_funded boolean;
  v_notes text;
  v_days text[] := '{}'::text[];
  v_day_names text[] := array['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  v_result jsonb;
begin
  if not core.apcare_is_staff() or v_setting_id is null then
    raise exception 'Only nursery staff can update child booking patterns.';
  end if;

  if not exists (
    select 1 from early_years.children
     where id = p_child_id and setting_id = v_setting_id
  ) then
    raise exception 'Child not found for this setting.';
  end if;

  if p_sessions is null or jsonb_typeof(p_sessions) <> 'array' then
    raise exception 'Sessions must be provided as a list.';
  end if;

  -- Archive previous active rows (zero deletes!)
  update early_years.child_booking_patterns
     set is_active = false,
         effective_to = v_today_uk,
         updated_at = now()
   where setting_id = v_setting_id
     and child_id = p_child_id
     and is_active = true;

  for v_item in select * from jsonb_array_elements(p_sessions)
  loop
    v_day := (v_item ->> 'day_of_week')::smallint;
    v_type := lower(btrim(coalesce(v_item ->> 'session_type', 'full_day')));
    if v_day < 1 or v_day > 5 then
      raise exception 'day_of_week must be between 1 (Monday) and 5 (Friday).';
    end if;
    if v_type not in ('full_day', 'morning', 'afternoon', 'custom') then
      raise exception 'Invalid session_type: %', v_type;
    end if;

    v_start := coalesce(nullif(btrim(v_item ->> 'start_time'), '')::time,
      case v_type
        when 'morning' then '08:00'::time
        when 'afternoon' then '13:00'::time
        else '08:00'::time
      end);
    v_end := coalesce(nullif(btrim(v_item ->> 'end_time'), '')::time,
      case v_type
        when 'morning' then '13:00'::time
        when 'afternoon' then '18:00'::time
        else '18:00'::time
      end);
    if v_end <= v_start then
      raise exception 'Session end time must be after start time.';
    end if;

    v_funded := coalesce((v_item ->> 'funded_hours_flag')::boolean, false);
    v_notes := nullif(btrim(coalesce(v_item ->> 'notes', '')), '');

    insert into early_years.child_booking_patterns (
      setting_id, child_id, day_of_week, session_type,
      start_time, end_time, effective_from, funded_hours_flag, notes,
      is_active, created_by
    ) values (
      v_setting_id, p_child_id, v_day, v_type,
      v_start, v_end, v_eff, v_funded, v_notes,
      true, auth.uid()
    );

    if not (v_day_names[v_day] = any(v_days)) then
      v_days := array_append(v_days, v_day_names[v_day]);
    end if;
  end loop;

  -- Keep children.expected_days automatically in sync for Absence Follow-Ups
  update early_years.children
     set expected_days = to_jsonb(v_days)
   where id = p_child_id
     and setting_id = v_setting_id;

  select coalesce(jsonb_agg(to_jsonb(bp) order by bp.day_of_week), '[]'::jsonb)
    into v_result
    from early_years.child_booking_patterns bp
   where bp.setting_id = v_setting_id
     and bp.child_id = p_child_id
     and bp.is_active = true;

  return jsonb_build_object(
    'ok', true,
    'expected_days', to_jsonb(v_days),
    'patterns', v_result
  );
end;
$$;

revoke all on function early_years.save_child_weekly_pattern(uuid, jsonb, date) from public, anon;
grant execute on function early_years.save_child_weekly_pattern(uuid, jsonb, date) to authenticated;


-- ============================================================================
-- 4. EXTEND get_parent_portal() WITH photo_consent, CONSENTED media_path & bookings
--    (Preserves separated-parent privacy 100% — never leaks other parent's data)
-- ============================================================================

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
        'key_person_id', 'key_person_name', 'photo_consent'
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
      select coalesce(jsonb_agg(
        core.apcare_only(to_jsonb(o), array[
          'id', 'child_id', 'source_type', 'developmental_area', 'created_at',
          'parent_carer_contribution', 'notice', 'what_child_can_do',
          'evidence_attachment_label'
        ]) || jsonb_build_object(
          'media_path', case when coalesce(m.photo_consent, false) then o.media_path else null end
        )
        order by o.created_at desc
      ), '[]')
      from (
        select * from early_years.child_observations x
        where x.child_id in (select id from mine)
          and coalesce(to_jsonb(x) ->> 'flag_for_discussion', 'false') <> 'true'
          and (
            coalesce(x.source_type, 'practitioner') <> 'parent'
            or x.created_by = (select auth.uid())
          )
        order by x.created_at desc limit 40) o
      join mine m on m.id = o.child_id),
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
        order by y.created_at desc limit 50) g),
    'bookings', (
      select coalesce(jsonb_agg(core.apcare_only(to_jsonb(bp), array[
        'id', 'child_id', 'day_of_week', 'session_type', 'start_time', 'end_time',
        'funded_hours_flag', 'effective_from'
      ]) order by bp.day_of_week), '[]')
      from early_years.child_booking_patterns bp
      where bp.child_id in (select id from mine)
        and bp.is_active = true)
  );
$$;

commit;

notify pgrst, 'reload schema';
