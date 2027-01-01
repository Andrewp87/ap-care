-- AP Care / Sapling: Move shared tables & functions into `core` and
-- Early Years & Clubs tables & functions into `early_years`.
-- Preserves all rows, foreign keys, indexes, RLS policies, triggers, and Realtime.

begin;

create schema if not exists core;
create schema if not exists early_years;
set local search_path to core, early_years, public, extensions;

revoke all on schema core from public, anon;
revoke all on schema early_years from public, anon;
grant usage on schema core to authenticated, service_role;
grant usage on schema early_years to authenticated, service_role;

-- 1. Move shared enum types into core
do $$ begin if exists (select 1 from pg_type t join pg_namespace n on n.oid=t.typnamespace where n.nspname='public' and t.typname='user_role') then alter type public.user_role set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_type t join pg_namespace n on n.oid=t.typnamespace where n.nspname='public' and t.typname='uk_ie_territory') then alter type public.uk_ie_territory set schema core; end if; end $$;

-- 2. Move shared tables into core
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='settings') then alter table public.settings set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='rooms') then alter table public.rooms set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='profiles') then alter table public.profiles set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='audit_logs') then alter table public.audit_logs set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='platform_admins') then alter table public.platform_admins set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='platform_log') then alter table public.platform_log set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='staff_lock_pins') then alter table public.staff_lock_pins set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='scr_entries') then alter table public.scr_entries set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='staff_attendance') then alter table public.staff_attendance set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='visitor_logs') then alter table public.visitor_logs set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='roll_calls') then alter table public.roll_calls set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='invoices') then alter table public.invoices set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='bank_shifts') then alter table public.bank_shifts set schema core; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='setting_frameworks') then alter table public.setting_frameworks set schema core; end if; end $$;

-- 3. Move Early Years & Clubs tables into early_years
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='absence_follow_ups') then alter table public.absence_follow_ups set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='accident_reports') then alter table public.accident_reports set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='activity_completions') then alter table public.activity_completions set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='child_attendance') then alter table public.child_attendance set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='child_collection_pins') then alter table public.child_collection_pins set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='child_observations') then alter table public.child_observations set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='children') then alter table public.children set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='custom_activities') then alter table public.custom_activities set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='daily_logs') then alter table public.daily_logs set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='extra_session_requests') then alter table public.extra_session_requests set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='eypp_records') then alter table public.eypp_records set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='ilp_plans') then alter table public.ilp_plans set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='ilp_reviews') then alter table public.ilp_reviews set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='medication_consents') then alter table public.medication_consents set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='medication_logs') then alter table public.medication_logs set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='messages') then alter table public.messages set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='one_page_profiles') then alter table public.one_page_profiles set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='parent_child_links') then alter table public.parent_child_links set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='provision_records') then alter table public.provision_records set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='roll_call_entries') then alter table public.roll_call_entries set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='safeguarding_follow_ups') then alter table public.safeguarding_follow_ups set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='safeguarding_records') then alter table public.safeguarding_records set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='senco_cycles') then alter table public.senco_cycles set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='sleep_checks') then alter table public.sleep_checks set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='sleep_logs') then alter table public.sleep_logs set schema early_years; end if; end $$;
do $$ begin if exists (select 1 from pg_tables where schemaname='public' and tablename='two_year_checks') then alter table public.two_year_checks set schema early_years; end if; end $$;

-- 4. Move functions to core or early_years (keeps OIDs attached to triggers & RLS policies)
do $$ begin if to_regprocedure('public.add_safeguarding_follow_up(uuid,date,text,text,text,text,jsonb,boolean)') is not null then alter function public.add_safeguarding_follow_up(uuid,date,text,text,text,text,jsonb,boolean) set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_guard_accident_insert()') is not null then alter function public.apcare_guard_accident_insert() set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_guard_archive()') is not null then alter function public.apcare_guard_archive() set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_guard_child_attendance()') is not null then alter function public.apcare_guard_child_attendance() set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_guard_children_allergies()') is not null then alter function public.apcare_guard_children_allergies() set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_guard_roll_call_end()') is not null then alter function public.apcare_guard_roll_call_end() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_guard_safeguarding_insert()') is not null then alter function public.apcare_guard_safeguarding_insert() set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_guard_sign_in()') is not null then alter function public.apcare_guard_sign_in() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_guard_staff_attendance()') is not null then alter function public.apcare_guard_staff_attendance() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_is_dsl()') is not null then alter function public.apcare_is_dsl() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_is_manager()') is not null then alter function public.apcare_is_manager() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_is_parent()') is not null then alter function public.apcare_is_parent() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_is_platform_admin()') is not null then alter function public.apcare_is_platform_admin() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_is_staff()') is not null then alter function public.apcare_is_staff() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_only(jsonb,text[])') is not null then alter function public.apcare_only(jsonb,text[]) set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_parent_can_access_child(uuid)') is not null then alter function public.apcare_parent_can_access_child(uuid) set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_prevent_delete()') is not null then alter function public.apcare_prevent_delete() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_setting_id()') is not null then alter function public.apcare_setting_id() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_stamp_audit_log()') is not null then alter function public.apcare_stamp_audit_log() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_stamp_message_sender()') is not null then alter function public.apcare_stamp_message_sender() set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_stamp_sleep_checks()') is not null then alter function public.apcare_stamp_sleep_checks() set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_stamp_sleep_logs()') is not null then alter function public.apcare_stamp_sleep_logs() set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_stamp_staff_attendance()') is not null then alter function public.apcare_stamp_staff_attendance() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_stamp_visitor_logs()') is not null then alter function public.apcare_stamp_visitor_logs() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_two_step_done()') is not null then alter function public.apcare_two_step_done() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.apcare_user_role()') is not null then alter function public.apcare_user_role() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.clear_staff_lock_pin()') is not null then alter function public.clear_staff_lock_pin() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.current_user_role()') is not null then alter function public.current_user_role() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.current_user_setting()') is not null then alter function public.current_user_setting() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.get_floor_pfa_status()') is not null then alter function public.get_floor_pfa_status() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.get_parent_portal()') is not null then alter function public.get_parent_portal() set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.get_staff_lock_pin_status()') is not null then alter function public.get_staff_lock_pin_status() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.handle_new_auth_user()') is not null then alter function public.handle_new_auth_user() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.mark_accident_parent_informed(uuid,boolean,text)') is not null then alter function public.mark_accident_parent_informed(uuid,boolean,text) set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.mark_dose_parent_informed(uuid)') is not null then alter function public.mark_dose_parent_informed(uuid) set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.platform_accounts(uuid)') is not null then alter function public.platform_accounts(uuid) set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.platform_activity(integer)') is not null then alter function public.platform_activity(integer) set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.platform_add_admin(text,text)') is not null then alter function public.platform_add_admin(text,text) set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.platform_check()') is not null then alter function public.platform_check() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.platform_keep_apart()') is not null then alter function public.platform_keep_apart() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.platform_log_is_permanent()') is not null then alter function public.platform_log_is_permanent() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.platform_nurseries()') is not null then alter function public.platform_nurseries() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.platform_record(text,uuid,uuid,text)') is not null then alter function public.platform_record(text,uuid,uuid,text) set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.platform_remove_admin(text)') is not null then alter function public.platform_remove_admin(text) set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.platform_save_nursery(text,text,uuid)') is not null then alter function public.platform_save_nursery(text,text,uuid) set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.platform_set_account(uuid,uuid,text)') is not null then alter function public.platform_set_account(uuid,uuid,text) set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.platform_status()') is not null then alter function public.platform_status() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.prevent_audit_log_mutation()') is not null then alter function public.prevent_audit_log_mutation() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.prevent_site_owner_demotion()') is not null then alter function public.prevent_site_owner_demotion() set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.prevent_statutory_child_deletion()') is not null then alter function public.prevent_statutory_child_deletion() set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.record_medication_dose_override_safe(uuid,numeric,text,text,timestamp with time zone,text)') is not null then alter function public.record_medication_dose_override_safe(uuid,numeric,text,text,timestamp with time zone,text) set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.record_medication_dose_safe(uuid,numeric,text,text,timestamp with time zone)') is not null then alter function public.record_medication_dose_safe(uuid,numeric,text,text,timestamp with time zone) set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.set_child_collection_pin(uuid,text)') is not null then alter function public.set_child_collection_pin(uuid,text) set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.set_staff_lock_pin(text)') is not null then alter function public.set_staff_lock_pin(text) set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.sign_out_child_safe(uuid,uuid,text,text,boolean,text,boolean)') is not null then alter function public.sign_out_child_safe(uuid,uuid,text,text,boolean,text,boolean) set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.start_sleep_session_safe(uuid,text)') is not null then alter function public.start_sleep_session_safe(uuid,text) set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.sync_roll_call_safe(uuid,boolean,timestamp with time zone,timestamp with time zone,jsonb,jsonb,jsonb,text)') is not null then alter function public.sync_roll_call_safe(uuid,boolean,timestamp with time zone,timestamp with time zone,jsonb,jsonb,jsonb,text) set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.verify_child_collection_pin(uuid,text)') is not null then alter function public.verify_child_collection_pin(uuid,text) set schema early_years; end if; end $$;
do $$ begin if to_regprocedure('public.verify_staff_lock_pin(text)') is not null then alter function public.verify_staff_lock_pin(text) set schema core; end if; end $$;
do $$ begin if to_regprocedure('public.void_medication_record(text,uuid,text)') is not null then alter function public.void_medication_record(text,uuid,text) set schema early_years; end if; end $$;

-- 5. Update function bodies & search_path to reference core and early_years explicitly
CREATE OR REPLACE FUNCTION early_years.add_safeguarding_follow_up(p_record_id uuid, p_follow_up_date date DEFAULT NULL::date, p_note text DEFAULT NULL::text, p_action_taken text DEFAULT NULL::text, p_status text DEFAULT 'Open'::text, p_outcome text DEFAULT NULL::text, p_referrals jsonb DEFAULT NULL::jsonb, p_mark_referrals_checked boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_setting uuid := core.apcare_setting_id();
  v_uid uuid := auth.uid();
  v_actor text;
  v_rec early_years.safeguarding_records%rowtype;
  v_updated early_years.safeguarding_records%rowtype;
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
  if not core.apcare_is_dsl() or v_setting is null or v_uid is null then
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
  from early_years.safeguarding_records
  where id = p_record_id and setting_id = v_setting
  for update;

  if not found then
    raise exception 'Safeguarding record not found.';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'DSL')
  into v_actor
  from core.profiles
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

  insert into early_years.safeguarding_follow_ups (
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

  update early_years.safeguarding_records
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

  insert into core.audit_logs (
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
$function$;

CREATE OR REPLACE FUNCTION early_years.apcare_guard_accident_insert()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  if current_user in ('anon', 'authenticated') then
    new.created_at := now();
    if coalesce(new.parent_informed, false) = false then
      new.parent_informed := false;
      new.parent_informed_at := null;
      new.parent_informed_by := null;
      new.parent_notified_details := null;
      new.guardian_signed := false;
      new.signed_by_name := null;
    else
      if nullif(btrim(coalesce(new.parent_informed_at, '')), '') is null
         or nullif(btrim(coalesce(new.parent_informed_by, '')), '') is null then
        raise exception 'Enter when and who informed the parent, or save as not yet informed.';
      end if;
    end if;
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.apcare_guard_archive()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  if current_user in ('anon', 'authenticated')
     and new.archived is distinct from old.archived
     and not core.apcare_is_manager() then
    raise exception 'Only a manager or DSL can archive or restore a child.';
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.apcare_guard_child_attendance()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION early_years.apcare_guard_children_allergies()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_elem jsonb;
  v_sev text;
  v_allergen text;
begin
  if current_user in ('anon', 'authenticated') then
    if new.allergies_structured is null then
      new.allergies_structured := '[]'::jsonb;
    end if;
    if jsonb_typeof(new.allergies_structured) <> 'array' then
      raise exception 'Allergies must be saved as a list of entries.';
    end if;
    for v_elem in select * from jsonb_array_elements(new.allergies_structured) loop
      v_allergen := btrim(coalesce(v_elem ->> 'allergen', ''));
      v_sev := lower(btrim(coalesce(v_elem ->> 'severity', '')));
      if v_allergen = '' then
        raise exception 'Each allergy entry requires an allergen name.';
      end if;
      if v_sev not in ('mild', 'moderate', 'severe') then
        raise exception 'Each allergy entry requires staff to choose Mild, Moderate or Severe severity.';
      end if;
    end loop;
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION core.apcare_guard_roll_call_end()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION early_years.apcare_guard_safeguarding_insert()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION core.apcare_guard_sign_in()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_person text := to_jsonb(new) ->> tg_argv[0];
  v_open boolean;
begin
  if current_user not in ('anon', 'authenticated') then
    return new;
  end if;
  perform pg_advisory_xact_lock(hashtext('sign-in:' || v_person));
  execute format(
    'select exists (select 1 from %I.%I
       where %I::text = $1 and signed_out_at is null
         and (signed_in_at::timestamptz at time zone ''Europe/London'')::date
             = (now() at time zone ''Europe/London'')::date)', tg_table_schema, tg_table_name, tg_argv[0])
  into v_open using v_person;
  if v_open then
    raise exception 'Already signed in today. Press Sync to refresh the list.';
  end if;
  new.signed_in_at := now();
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION core.apcare_guard_staff_attendance()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION core.apcare_is_dsl()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select exists (
    select 1 from core.profiles
    where id = auth.uid()
      and setting_id is not null
      and role::text in ('site_owner', 'setting_manager_dsl')
  );
$function$;

CREATE OR REPLACE FUNCTION core.apcare_is_manager()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select exists (
    select 1 from core.profiles
    where id = auth.uid()
      and setting_id is not null
      and role::text in ('site_owner', 'setting_manager_dsl', 'manager')
  );
$function$;

CREATE OR REPLACE FUNCTION core.apcare_is_parent()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select lower(coalesce(core.apcare_user_role(), '')) = 'parent';
$function$;

CREATE OR REPLACE FUNCTION core.apcare_is_platform_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select core.apcare_two_step_done()
    and exists (select 1 from core.platform_admins where user_id = auth.uid());
$function$;

CREATE OR REPLACE FUNCTION core.apcare_is_staff()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select exists (
    select 1 from core.profiles
    where id = auth.uid()
      and setting_id is not null
      and role::text in ('site_owner', 'setting_manager_dsl', 'manager', 'floor_practitioner')
  );
$function$;

CREATE OR REPLACE FUNCTION core.apcare_only(p_row jsonb, p_columns text[])
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select jsonb_object_agg(k, p_row -> k) from unnest(p_columns) k;
$function$;

CREATE OR REPLACE FUNCTION early_years.apcare_parent_can_access_child(p_child_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select exists (
    select 1 from early_years.parent_child_links pcl
    where pcl.child_id = p_child_id
      and pcl.parent_user_id = auth.uid()
  );
$function$;

CREATE OR REPLACE FUNCTION core.apcare_prevent_delete()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  raise exception 'Records in % cannot be deleted. Use void with a reason instead.', tg_table_name;
end;
$function$;

CREATE OR REPLACE FUNCTION core.apcare_setting_id()
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select setting_id from core.profiles where id = auth.uid() limit 1;
$function$;

CREATE OR REPLACE FUNCTION core.apcare_stamp_audit_log()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  if current_user in ('anon', 'authenticated') then
    select coalesce(full_name, email, 'Staff') into new.actor_name
    from core.profiles where id = auth.uid();
    new.created_at := now();
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.apcare_stamp_message_sender()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_caller_role text := coalesce(nullif(current_setting('role', true), ''), '');
  v_full_name text;
  v_email text;
  v_role text;
begin
  -- Runs for every authenticated/anon app request (current_user is function owner inside SECURITY DEFINER)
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
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.apcare_stamp_sleep_checks()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  if current_user in ('anon', 'authenticated') then
    new.checked_at := now();
    new.created_at := now();
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.apcare_stamp_sleep_logs()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION core.apcare_stamp_staff_attendance()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION core.apcare_stamp_visitor_logs()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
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
$function$;

CREATE OR REPLACE FUNCTION core.apcare_two_step_done()
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'aal', '') = 'aal2';
$function$;

CREATE OR REPLACE FUNCTION core.apcare_user_role()
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select coalesce(role::text, 'floor_practitioner') from core.profiles where id = auth.uid() limit 1;
$function$;

CREATE OR REPLACE FUNCTION core.clear_staff_lock_pin()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
begin
  if not core.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only nursery staff can clear their lock screen PIN.'
      using errcode = '42501';
  end if;

  delete from core.staff_lock_pins
  where user_id = v_uid and setting_id = v_setting;

  return jsonb_build_object('ok', true, 'has_pin', false);
end;
$function$;

CREATE OR REPLACE FUNCTION core.current_user_role()
 RETURNS core.user_role
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select role from core.profiles where id = auth.uid();
$function$;

CREATE OR REPLACE FUNCTION core.current_user_setting()
 RETURNS uuid
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select setting_id from core.profiles where id = auth.uid();
$function$;

CREATE OR REPLACE FUNCTION core.get_floor_pfa_status()
 RETURNS TABLE(id uuid, staff_name text, staff_role text, pfa_status text, pfa_expiry_date date, supervised_only boolean, has_qts_eyps_eyts boolean, qualification_level text, archived boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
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
    s.qualification_level,
    coalesce(s.archived, false) as archived
  from core.scr_entries s
  where s.setting_id = core.apcare_setting_id()
    and core.apcare_is_staff()
    and coalesce(s.archived, false) = false
  order by s.staff_name asc;
$function$;

CREATE OR REPLACE FUNCTION early_years.get_parent_portal()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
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
        'id', 'first_name', 'last_name', 'date_of_birth', 'allergies', 'weaning_stage'
      ]) order by m.first_name), '[]')
      from mine m),
    'attendance', ( -- today's open sign-in only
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
          -- "Flag for discussion" notes are left out, so staff can speak to the parent first
          and coalesce(to_jsonb(x) ->> 'flag_for_discussion', 'false') <> 'true'
        order by x.created_at desc limit 40) o),
    'messages', (
      select coalesce(jsonb_agg(core.apcare_only(to_jsonb(g), array[
        'id', 'child_id', 'sender_name', 'message_text', 'created_at'
      ]) order by g.created_at desc), '[]')
      from (
        select * from early_years.messages y
        where y.child_id in (select id from mine)
        order by y.created_at desc limit 50) g)
  );
$function$;

CREATE OR REPLACE FUNCTION core.get_staff_lock_pin_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_row core.staff_lock_pins%rowtype;
  v_now timestamptz := now();
begin
  if not core.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only nursery staff can check lock screen PIN status.'
      using errcode = '42501';
  end if;

  select * into v_row
  from core.staff_lock_pins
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
$function$;

CREATE OR REPLACE FUNCTION core.handle_new_auth_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  -- Role and nursery are assigned by an administrator, never from sign-up data.
  insert into core.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, 'user@apcare.local'), '@', 1)),
    coalesce(new.email, ''),
    'guardian'
  )
  on conflict (id) do nothing;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.mark_accident_parent_informed(p_accident_id uuid, p_guardian_signed boolean DEFAULT false, p_signed_by_name text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_setting uuid := core.apcare_setting_id();
  v_uid uuid := auth.uid();
  v_actor text;
  v_acc early_years.accident_reports%rowtype;
  v_updated early_years.accident_reports%rowtype;
  v_now timestamptz := now();
  v_signed_name text := nullif(btrim(coalesce(p_signed_by_name, '')), '');
  v_uk_stamp text := to_char(v_now at time zone 'Europe/London', 'YYYY-MM-DD HH24:MI');
begin
  if not core.apcare_is_staff() or v_setting is null or v_uid is null then
    raise exception 'Only nursery staff can mark a parent as informed.'
      using errcode = '42501';
  end if;

  select * into v_acc
  from early_years.accident_reports
  where id = p_accident_id and setting_id = v_setting
  for update;

  if not found then
    raise exception 'Accident report not found.';
  end if;

  if nullif(btrim(coalesce(v_acc.parent_informed_at, '')), '') is not null then
    raise exception 'Parent has already been marked as informed for this accident.';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Staff')
  into v_actor
  from core.profiles
  where id = v_uid;
  v_actor := coalesce(v_actor, 'Staff');

  update early_years.accident_reports
  set
    parent_informed = true,
    parent_informed_at = v_now::text,
    parent_informed_by = v_actor,
    parent_notified_details = format('%s by %s', v_uk_stamp, v_actor),
    guardian_signed = coalesce(p_guardian_signed, false),
    signed_by_name = v_signed_name
  where id = v_acc.id
  returning * into v_updated;

  insert into core.audit_logs (
    setting_id, actor_name, category, action_description, legal_basis, integrity_hash
  ) values (
    v_setting,
    v_actor,
    'Accident',
    format('Marked parent informed for accident report (%s)', v_acc.child_label),
    'EYFS 2026 Accidents',
    encode(digest(v_setting::text || v_acc.id::text || v_now::text, 'sha256'), 'hex')
  );

  return to_jsonb(v_updated);
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.mark_dose_parent_informed(p_log_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_setting_id uuid := core.apcare_setting_id();
  v_actor text;
  v_log early_years.medication_logs%rowtype;
begin
  if not core.apcare_is_staff() then
    raise exception 'Only nursery staff can record this.';
  end if;

  update early_years.medication_logs
  set parent_informed_at = now()
  where id = p_log_id
    and setting_id = v_setting_id
    and voided_at is null
    and parent_informed_at is null
  returning * into v_log;

  if not found then
    raise exception 'This dose is already marked, has been voided, or could not be found.';
  end if;

  select coalesce(full_name, 'Staff') into v_actor from core.profiles where id = auth.uid();
  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (v_setting_id, coalesce(v_actor, 'Staff'), 'Medication',
    format('Recorded that the parent was informed of %s for %s', v_log.medicine_name, v_log.child_label),
    'EYFS 2026 para 3.62',
    encode(digest(v_log.id::text || now()::text, 'sha256'), 'hex'));

  return to_jsonb(v_log);
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_accounts(p_setting_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(id uuid, full_name text, email text, role text, setting_id uuid, nursery text, last_sign_in_at timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  perform core.platform_check();
  return query
    select p.id, p.full_name::text, p.email::text, case when p.setting_id is null then null else p.role::text end,
      p.setting_id, s.name::text, u.last_sign_in_at
    from core.profiles p
    left join core.settings s on s.id = p.setting_id
    left join auth.users u on u.id = p.id
    where (p_setting_id is null or p.setting_id = p_setting_id)
      and ((p.setting_id is null and p.role::text <> 'parent'
          and not exists (select 1 from early_years.parent_child_links l where l.parent_user_id = p.id))
        or p.role::text in ('site_owner', 'setting_manager_dsl', 'manager', 'floor_practitioner'))
      and not exists (select 1 from core.platform_admins a where a.user_id = p.id)
    order by s.name nulls first, p.full_name;
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_activity(p_limit integer DEFAULT 200)
 RETURNS TABLE(created_at timestamp with time zone, admin_email text, action text, nursery text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  perform core.platform_check();
  return query
    select l.created_at, l.admin_email, l.action, s.name::text
    from core.platform_log l left join core.settings s on s.id = l.setting_id
    order by l.id desc
    limit least(greatest(coalesce(p_limit, 200), 1), 1000);
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_add_admin(p_email text, p_note text DEFAULT NULL::text)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare v_id uuid;
begin
  select id into v_id from auth.users where lower(email) = lower(btrim(p_email));
  if v_id is null then
    raise exception 'There is no login for %. Create it first, under Authentication in Supabase.', p_email;
  end if;
  if exists (select 1 from core.platform_admins where user_id = v_id) then
    return p_email || ' is already an administrator.';
  end if;
  insert into core.platform_admins (user_id, email, note) values (v_id, lower(btrim(p_email)), p_note);
  insert into core.platform_log (admin_email, action, account_id)
  values ('Supabase dashboard', 'Added administrator ' || lower(btrim(p_email)) || coalesce(' (' || p_note || ')', ''), v_id);
  return p_email || ' is now an administrator.';
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_check()
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  if not core.apcare_is_platform_admin() then
    raise exception 'Only an AP Care administrator who has passed two-step sign-in can do this.'
      using errcode = '42501';
  end if;
  return (select email from core.platform_admins where user_id = auth.uid());
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_keep_apart()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  if tg_table_name = 'platform_admins' then
    if exists (select 1 from core.profiles where id = new.user_id and setting_id is not null)
       or exists (select 1 from early_years.parent_child_links where parent_user_id = new.user_id) then
      raise exception 'That login belongs to a nursery or a parent. Create a separate login for this person.';
    end if;
  elsif new.setting_id is not null
     and exists (select 1 from core.platform_admins where user_id = new.id) then
    raise exception 'An AP Care administrator cannot belong to a nursery. Use a separate login.';
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_log_is_permanent()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  raise exception 'The platform log cannot be changed or deleted.';
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_nurseries()
 RETURNS TABLE(id uuid, name text, regulator_urn text, children bigint, staff_logins bigint, parent_logins bigint)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  perform core.platform_check();
  return query
    select s.id, s.name::text, s.regulator_urn::text,
      (select count(*) from early_years.children c where c.setting_id = s.id and not coalesce(c.archived, false)),
      (select count(*) from core.profiles p where p.setting_id = s.id
        and p.role::text in ('site_owner', 'setting_manager_dsl', 'manager', 'floor_practitioner')),
      (select count(*) from core.profiles p where p.setting_id = s.id and p.role::text = 'parent')
    from core.settings s
    order by s.name;
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_record(p_admin text, p_setting_id uuid, p_account_id uuid, p_action text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  insert into core.platform_log (admin_email, action, setting_id, account_id)
  values (p_admin, p_action, p_setting_id, p_account_id);
  if p_setting_id is not null then
    insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
    values (p_setting_id, format('AP Care administrator (%s)', p_admin), 'Accounts', p_action, 'Platform administration',
      encode(digest(p_setting_id::text || p_action || now()::text, 'sha256'), 'hex'));
  end if;
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_remove_admin(p_email text)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare v_id uuid;
begin
  delete from core.platform_admins where email = lower(btrim(p_email)) returning user_id into v_id;
  if v_id is null then
    raise exception '% is not an administrator.', p_email;
  end if;
  insert into core.platform_log (admin_email, action, account_id)
  values ('Supabase dashboard', 'Removed administrator ' || lower(btrim(p_email)), v_id);
  return p_email || ' is no longer an administrator.';
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_save_nursery(p_name text, p_regulator_urn text DEFAULT NULL::text, p_id uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_admin text := core.platform_check();
  v_name text := btrim(coalesce(p_name, ''));
  v_urn text := nullif(btrim(coalesce(p_regulator_urn, '')), '');
  v_old text;
  v_id uuid := p_id;
begin
  if length(v_name) < 2 then
    raise exception 'Enter the nursery''s name.';
  end if;
  if v_urn is not null and exists (
    select 1 from core.settings s where lower(s.regulator_urn::text) = lower(v_urn) and s.id is distinct from p_id) then
    raise exception 'Another nursery already has Ofsted number %.', v_urn;
  end if;

  if p_id is null then
    insert into core.settings (name, regulator_urn) values (v_name, v_urn) returning settings.id into v_id;
  else
    select s.name into v_old from core.settings s where s.id = p_id for update;
    if not found then
      raise exception 'Nursery not found.';
    end if;
    update core.settings s set name = v_name, regulator_urn = coalesce(v_urn, s.regulator_urn) where s.id = p_id;
  end if;

  perform core.platform_record(v_admin, v_id, null, case when p_id is null
    then format('Added the nursery %s', v_name)
    else format('Changed the nursery %s to %s%s', v_old, v_name, coalesce(', Ofsted number ' || v_urn, '')) end);
  return v_id;
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_set_account(p_account_id uuid, p_setting_id uuid DEFAULT NULL::uuid, p_role text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_admin text := core.platform_check();
  v_old core.profiles%rowtype;
  v_who text;
begin
  select * into v_old from core.profiles where profiles.id = p_account_id for update;
  if not found then
    raise exception 'Login not found.';
  end if;
  if exists (select 1 from core.platform_admins where user_id = p_account_id) then
    raise exception 'An AP Care administrator''s own login cannot be changed here.' using errcode = '42501';
  end if;
  if v_old.role::text = 'parent' or exists (select 1 from early_years.parent_child_links where parent_user_id = p_account_id) then
    raise exception 'This is a parent''s login. The nursery looks after it.' using errcode = '42501';
  end if;
  if (p_setting_id is null) <> (p_role is null) then
    raise exception 'Choose both a nursery and a role, or neither to remove access.';
  end if;
  if p_role is not null and p_role not in ('site_owner', 'setting_manager_dsl', 'manager', 'floor_practitioner') then
    raise exception 'Choose a staff role.';
  end if;
  if p_setting_id is not null and not exists (select 1 from core.settings s where s.id = p_setting_id) then
    raise exception 'Nursery not found.';
  end if;

  execute format('update core.profiles set setting_id = $1, role = %L where id = $2', coalesce(p_role, 'guardian'))
    using p_setting_id, p_account_id;

  v_who := format('%s (%s)', coalesce(v_old.full_name, 'a login'), v_old.email);
  if v_old.setting_id is not null and v_old.setting_id is distinct from p_setting_id then
    perform core.platform_record(v_admin, v_old.setting_id, p_account_id,
      format('Removed access for %s, who was %s', v_who, v_old.role));
  end if;
  if p_setting_id is not null then
    perform core.platform_record(v_admin, p_setting_id, p_account_id, format('Gave %s the role %s', v_who, p_role));
  end if;
end;
$function$;

CREATE OR REPLACE FUNCTION core.platform_status()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
  select jsonb_build_object(
    'admin', exists (select 1 from core.platform_admins where user_id = auth.uid()),
    'two_step', core.apcare_two_step_done());
$function$;

CREATE OR REPLACE FUNCTION core.prevent_audit_log_mutation()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  raise exception 'AP Care Compliance Rule: Audit trail records are immutable and cannot be updated or deleted.';
end;
$function$;

CREATE OR REPLACE FUNCTION core.prevent_site_owner_demotion()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
begin
  if old.role = 'site_owner' and new.role is distinct from 'site_owner' and not core.apcare_is_platform_admin() then
    raise exception 'Only an AP Care administrator can remove or change a site owner.';
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.prevent_statutory_child_deletion()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  if old.is_archived = true and old.retention_until_date is not null and old.retention_until_date > current_date then
    raise exception 'AP Care Statutory Retention Rule: Archived child records are locked until % (Age 25 Limitation Act retention) and cannot be deleted.', old.retention_until_date;
  end if;
  return old;
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.record_medication_dose_override_safe(p_consent_id uuid, p_dose_amount numeric, p_dose_unit text, p_witnessed_by text DEFAULT NULL::text, p_parent_informed_at timestamp with time zone DEFAULT NULL::timestamp with time zone, p_override_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_setting uuid := core.apcare_setting_id();
  v_uid uuid := auth.uid();
  v_actor text;
  v_consent early_years.medication_consents%rowtype;
  v_child early_years.children%rowtype;
  v_child_name text;
  v_reason text := btrim(coalesce(p_override_reason, ''));
  v_unit text := btrim(coalesce(p_dose_unit, ''));
  v_dose_text text;
  v_now timestamptz := now();
  v_inserted early_years.medication_logs%rowtype;
begin
  if not core.apcare_is_manager() or v_setting is null or v_uid is null then
    raise exception 'Only a manager, DSL or site owner can record a dose given outside consent limits.'
      using errcode = '42501';
  end if;

  if p_dose_amount is null or p_dose_amount <= 0 then
    raise exception 'Enter a valid positive dose amount.';
  end if;

  if length(v_reason) < 5 then
    raise exception 'Recording a dose given outside limits requires a clear reason (at least 5 characters).';
  end if;

  select * into v_consent
  from early_years.medication_consents
  where id = p_consent_id and setting_id = v_setting
  for update;

  if not found then
    raise exception 'Medication consent not found.';
  end if;

  if v_consent.voided_at is not null then
    raise exception 'Cannot record a dose against a voided consent.';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Manager')
  into v_actor
  from core.profiles
  where id = v_uid;
  v_actor := coalesce(v_actor, 'Manager');

  select * into v_child
  from early_years.children
  where id::text = v_consent.child_id::text and setting_id = v_setting;

  v_child_name := coalesce(nullif(btrim(coalesce(v_child.first_name, '') || ' ' || coalesce(v_child.last_name, '')), ''), 'Child');
  v_dose_text := trim(to_char(p_dose_amount, 'FM999999990.####')) || case when v_unit <> '' then ' ' || v_unit else '' end;

  insert into early_years.medication_logs (
    setting_id,
    child_id,
    child_label,
    consent_id,
    medication_name,
    medicine_name,
    dosage,
    dose_given,
    dose_amount,
    dose_unit,
    administered_by,
    witnessed_by,
    time_given,
    parent_informed_at,
    is_limit_override,
    override_reason,
    override_recorded_by,
    created_at
  ) values (
    v_setting,
    v_child.id,
    v_child_name,
    v_consent.id::text,
    v_consent.medicine_name,
    v_consent.medicine_name,
    v_dose_text,
    v_dose_text,
    p_dose_amount,
    nullif(v_unit, ''),
    v_actor,
    nullif(btrim(coalesce(p_witnessed_by, '')), ''),
    v_now::text,
    case when p_parent_informed_at is not null then p_parent_informed_at::text else null end,
    true,
    v_reason,
    v_actor,
    v_now
  )
  returning * into v_inserted;

  insert into core.audit_logs (
    setting_id, actor_name, category, action_description, legal_basis, integrity_hash
  ) values (
    v_setting,
    v_actor,
    'Medication (Override)',
    format('MANAGER OVERRIDE — Recorded dose already given outside limits for %s (%s %s): %s',
      v_child_name, v_consent.medicine_name, v_dose_text, v_reason),
    'EYFS 2026 para 3.61-3.62',
    encode(digest(v_setting::text || v_inserted.id::text || v_now::text, 'sha256'), 'hex')
  );

  return to_jsonb(v_inserted);
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.record_medication_dose_safe(p_consent_id uuid, p_dose_amount numeric, p_dose_unit text, p_witnessed_by text DEFAULT NULL::text, p_parent_informed_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_setting_id uuid := core.apcare_setting_id();
  v_consent early_years.medication_consents%rowtype;
  v_child early_years.children%rowtype;
  v_actor_name text;
  v_last_dose_at timestamptz;
  v_doses_24h integer := 0;
  v_now timestamptz := now();
  v_log early_years.medication_logs%rowtype;
  v_today_uk date := (now() at time zone 'Europe/London')::date;
begin
  if not core.apcare_is_staff() then
    raise exception 'Only nursery staff can record a dose.';
  end if;

  if p_dose_amount is null or p_dose_amount <= 0 then
    raise exception 'Dose amount must be greater than zero.';
  end if;

  select * into v_consent
  from early_years.medication_consents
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
    select 1 from early_years.child_attendance ca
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
    from early_years.medication_logs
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
    from early_years.medication_logs
    where setting_id = v_setting_id
      and consent_id = p_consent_id::text
      and voided_at is null
      and created_at >= v_now - interval '24 hours';

    if v_doses_24h >= v_consent.max_doses_per_24h then
      raise exception 'Blocked: maximum of % doses in 24 hours already reached.', v_consent.max_doses_per_24h;
    end if;
  end if;

  select * into v_child
  from early_years.children
  where id::text = v_consent.child_id::text and setting_id = v_setting_id;

  select coalesce(full_name, 'Staff') into v_actor_name
  from core.profiles where id = auth.uid();

  insert into early_years.medication_logs (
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
  insert into core.audit_logs (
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

CREATE OR REPLACE FUNCTION early_years.set_child_collection_pin(p_child_id uuid, p_pin text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_child early_years.children%rowtype;
  v_actor text;
begin
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    raise exception 'Collection PIN must be exactly 4 digits.';
  end if;

  select * into v_child from early_years.children
  where id = p_child_id and setting_id = core.apcare_setting_id();

  if not found or not (core.apcare_is_manager()
      or (core.apcare_is_parent() and early_years.apcare_parent_can_access_child(p_child_id))) then
    raise exception 'Only a manager, DSL or linked parent can change this collection PIN.';
  end if;

  insert into early_years.child_collection_pins (child_id, setting_id, pin_hash, failed_attempts, locked_until, updated_at)
  values (p_child_id, v_child.setting_id, crypt(p_pin, gen_salt('bf')), 0, null, now())
  on conflict (child_id) do update
  set pin_hash = excluded.pin_hash, failed_attempts = 0, locked_until = null, updated_at = now();

  select coalesce(full_name, 'User') into v_actor from core.profiles where id = auth.uid();
  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (v_child.setting_id, coalesce(v_actor, 'User'), 'Security',
    format('Changed collection PIN for %s %s', v_child.first_name, v_child.last_name),
    'EYFS 2026 para 3.89',
    encode(digest(p_child_id::text || now()::text, 'sha256'), 'hex'));
end;
$function$;

CREATE OR REPLACE FUNCTION core.set_staff_lock_pin(p_pin text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_pin text := btrim(coalesce(p_pin, ''));
  v_hash text;
begin
  if not core.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only nursery staff can set a lock screen PIN.'
      using errcode = '42501';
  end if;

  if v_pin !~ '^[0-9]{4,6}$' then
    raise exception 'PIN must be 4 to 6 digits.';
  end if;

  -- Slow bcrypt hash (cost 10)
  v_hash := crypt(v_pin, gen_salt('bf', 10));

  insert into core.staff_lock_pins (user_id, setting_id, pin_hash, failed_attempts, locked_until, updated_at)
  values (v_uid, v_setting, v_hash, 0, null, now())
  on conflict (user_id) do update
    set setting_id = excluded.setting_id,
        pin_hash = excluded.pin_hash,
        failed_attempts = 0,
        locked_until = null,
        updated_at = now();

  return jsonb_build_object('ok', true, 'has_pin', true);
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.sign_out_child_safe(p_attendance_id uuid, p_child_id uuid, p_collector_name text, p_pin text DEFAULT NULL::text, p_override boolean DEFAULT false, p_override_reason text DEFAULT NULL::text, p_photo_id_checked boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_setting_id uuid := core.apcare_setting_id();
  v_role text := lower(coalesce(core.apcare_user_role(), ''));
  v_actor_name text;
  v_child early_years.children%rowtype;
  v_att early_years.child_attendance%rowtype;
  v_collector text := btrim(coalesce(p_collector_name, ''));
  v_is_authorised boolean := false;
  v_pin_res jsonb;
  v_needs_override boolean := false;
  v_now timestamptz := now();
begin
  if not core.apcare_is_staff() then
    raise exception 'Only nursery staff can sign a child out.';
  end if;

  if v_collector = '' then
    raise exception 'Please select or enter a collector name.';
  end if;

  select * into v_child
  from early_years.children
  where id = p_child_id and setting_id = v_setting_id;

  if not found then
    raise exception 'Child not found in current setting.';
  end if;

  select * into v_att
  from early_years.child_attendance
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
    v_pin_res := early_years.verify_child_collection_pin(p_child_id, p_pin);
    if not coalesce((v_pin_res->>'ok')::boolean, false) then
      -- Returned as a 400 response, not raised: raising would undo the failed-attempt count,
      -- so the 5-attempt lockout would never trigger.
      perform set_config('response.status', '400', true);
      return jsonb_build_object('code', 'P0001',
        'message', coalesce(v_pin_res->>'reason', 'Incorrect 4-digit Collection PIN.'));
    end if;
  end if;

  update early_years.child_attendance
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
  from core.profiles where id = auth.uid();

  insert into core.audit_logs (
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

CREATE OR REPLACE FUNCTION early_years.start_sleep_session_safe(p_child_id uuid, p_cot_identifier text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_setting_id uuid := core.apcare_setting_id();
  v_cot text := btrim(coalesce(p_cot_identifier, ''));
  v_child early_years.children%rowtype;
  v_actor_name text;
  v_interval integer := 10;
  v_now timestamptz := now();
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

  if not exists (
    select 1 from early_years.child_attendance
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
$function$;

CREATE OR REPLACE FUNCTION early_years.sync_roll_call_safe(p_id uuid, p_is_drill boolean DEFAULT true, p_started_at timestamp with time zone DEFAULT NULL::timestamp with time zone, p_ended_at timestamp with time zone DEFAULT NULL::timestamp with time zone, p_child_entries jsonb DEFAULT '[]'::jsonb, p_staff_entries jsonb DEFAULT '[]'::jsonb, p_visitor_entries jsonb DEFAULT '[]'::jsonb, p_early_end_reason text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_setting uuid := core.apcare_setting_id();
  v_uid uuid := auth.uid();
  v_actor text;
  v_existing core.roll_calls%rowtype;
  v_existed boolean := false;
  v_was_ended boolean := false;
  v_rc core.roll_calls%rowtype;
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
  if not core.apcare_is_staff() or v_setting is null or v_uid is null then
    raise exception 'Only nursery staff can run a fire roll call.'
      using errcode = '42501';
  end if;

  if p_id is null then
    raise exception 'Roll call ID is required.';
  end if;

  select * into v_existing from core.roll_calls where id = p_id for update;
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
    from early_years.roll_call_entries e
    where e.roll_call_id = v_existing.id;
    return jsonb_build_object('roll_call', to_jsonb(v_existing), 'entries', v_entries_out, 'already_synced', true);
  end if;

  -- Compute accounted & unaccounted counts from valid tenant children, staff, and visitors
  select
    count(*),
    count(*) filter (where nullif(btrim(coalesce(elem ->> 'accounted_at', '')), '') is null)
  into v_total_children, v_missing_children
  from jsonb_array_elements(v_children) elem
  join early_years.children c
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
  from core.profiles
  where id = v_uid;
  v_actor := coalesce(v_actor, 'Staff');

  if not v_existed then
    insert into core.roll_calls (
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
    update core.roll_calls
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
  insert into early_years.roll_call_entries (roll_call_id, child_id, accounted_at)
  select
    p_id,
    c.id,
    case
      when nullif(btrim(coalesce(elem ->> 'accounted_at', '')), '') is not null
      then (elem ->> 'accounted_at')::timestamptz
      else null
    end
  from jsonb_array_elements(v_children) elem
  join early_years.children c
    on c.id = (elem ->> 'child_id')::uuid
   and c.setting_id = v_setting
  on conflict (roll_call_id, child_id) do update
    set accounted_at = excluded.accounted_at;

  if not v_existed then
    insert into core.audit_logs (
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
    insert into core.audit_logs (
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
  from early_years.roll_call_entries e
  where e.roll_call_id = p_id;

  return jsonb_build_object('roll_call', to_jsonb(v_rc), 'entries', v_entries_out, 'already_synced', false);
end;
$function$;

CREATE OR REPLACE FUNCTION early_years.verify_child_collection_pin(p_child_id uuid, p_pin text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_row early_years.child_collection_pins%rowtype;
begin
  select * into v_row
  from early_years.child_collection_pins
  where child_id = p_child_id
    and setting_id = core.apcare_setting_id();

  if not found then
    return jsonb_build_object('ok', false, 'locked', false, 'reason', 'PIN not configured. Ask a manager to reset it.');
  end if;

  if v_row.locked_until is not null and v_row.locked_until > now() then
    return jsonb_build_object('ok', false, 'locked', true, 'reason', 'PIN locked after 5 wrong attempts. Manager must reset.');
  end if;

  if v_row.pin_hash = crypt(coalesce(p_pin, ''), v_row.pin_hash) then
    update early_years.child_collection_pins
    set failed_attempts = 0, locked_until = null, updated_at = now()
    where child_id = p_child_id;
    return jsonb_build_object('ok', true, 'locked', false);
  end if;

  update early_years.child_collection_pins
  set failed_attempts = failed_attempts + 1,
      locked_until = case when failed_attempts + 1 >= 5 then now() + interval '30 minutes' else null end,
      updated_at = now()
  where child_id = p_child_id
  returning * into v_row;

  return jsonb_build_object(
    'ok', false,
    'locked', (v_row.locked_until is not null and v_row.locked_until > now()),
    'attempts_remaining', greatest(0, 5 - v_row.failed_attempts),
    'reason', case when v_row.failed_attempts >= 5 then 'PIN locked after 5 wrong attempts. Manager must reset.' else 'Incorrect 4-digit Collection PIN.' end
  );
end;
$function$;

CREATE OR REPLACE FUNCTION core.verify_staff_lock_pin(p_pin text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_pin text := btrim(coalesce(p_pin, ''));
  v_row core.staff_lock_pins%rowtype;
  v_now timestamptz := now();
  v_next_attempts integer;
  v_lock_until timestamptz;
  v_actor text;
begin
  if not core.apcare_is_staff() or v_uid is null or v_setting is null then
    raise exception 'Only nursery staff can verify a lock screen PIN.'
      using errcode = '42501';
  end if;

  select * into v_row
  from core.staff_lock_pins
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
    update core.staff_lock_pins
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
    update core.staff_lock_pins
    set failed_attempts = v_next_attempts,
        locked_until = v_lock_until,
        updated_at = v_now
    where user_id = v_uid;

    select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Staff')
    into v_actor
    from core.profiles where id = v_uid;

    insert into core.audit_logs (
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

  update core.staff_lock_pins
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
$function$;

CREATE OR REPLACE FUNCTION early_years.void_medication_record(p_table_name text, p_record_id uuid, p_reason text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'core', 'early_years', 'extensions'
AS $function$
declare
  v_setting_id uuid := core.apcare_setting_id();
  v_role text := lower(coalesce(core.apcare_user_role(), ''));
  v_reason text := btrim(coalesce(p_reason, ''));
  v_actor_name text;
  v_now timestamptz := now();
  v_result jsonb;
begin
  if v_role not in ('site_owner', 'setting_manager_dsl', 'manager') then
    raise exception 'Only a Site Owner, DSL, or Manager can void medication records.';
  end if;

  if length(v_reason) < 5 then
    raise exception 'Please enter a void reason of at least 5 characters.';
  end if;

  select coalesce(full_name, 'Manager') into v_actor_name
  from core.profiles where id = auth.uid();

  if p_table_name = 'medication_logs' then
    update early_years.medication_logs
    set voided_at = v_now,
        voided_by = auth.uid(),
        void_reason = v_reason
    where id = p_record_id and setting_id = v_setting_id and voided_at is null
    returning to_jsonb(medication_logs.*) into v_result;
  elsif p_table_name = 'medication_consents' then
    update early_years.medication_consents
    set voided_at = v_now,
        voided_by = auth.uid(),
        void_reason = v_reason
    where id = p_record_id and setting_id = v_setting_id and voided_at is null
    returning to_jsonb(medication_consents.*) into v_result;
  else
    raise exception 'Unsupported table for void: %', p_table_name;
  end if;

  if v_result is null then
    raise exception 'Record not found, already voided, or outside your setting.';
  end if;

  insert into core.audit_logs (
    setting_id, actor_name, category, action_description, legal_basis, integrity_hash
  ) values (
    v_setting_id,
    coalesce(v_actor_name, 'Manager'),
    'Medication (Void)',
    format('Voided %s record %s. Reason: %s', p_table_name, p_record_id::text, v_reason),
    'EYFS 2026 para 3.61-3.62',
    encode(digest(p_record_id::text || v_now::text, 'sha256'), 'hex')
  );

  return v_result;
end;
$function$;

-- 6. Verify no app tables or functions remain in public and no function body references public.
do $$
declare
  v_pub_tables int;
  v_pub_funcs int;
  v_bad_refs int;
begin
  select count(*) into v_pub_tables from pg_tables where schemaname = 'public';
  if v_pub_tables > 0 then
    raise exception 'Expected 0 tables remaining in public, found %', v_pub_tables;
  end if;

  select count(*) into v_pub_funcs
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.proname not like 'pg_%';
  if v_pub_funcs > 0 then
    raise exception 'Expected 0 app functions remaining in public, found %', v_pub_funcs;
  end if;

  select count(*) into v_bad_refs
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname in ('core', 'early_years')
    and p.prokind = 'f'
    and pg_get_functiondef(p.oid) ~* '\mpublic\.';
  if v_bad_refs > 0 then
    raise exception 'Found % function(s) still referencing public. schema', v_bad_refs;
  end if;
end $$;

notify pgrst, 'reload schema';

commit;
