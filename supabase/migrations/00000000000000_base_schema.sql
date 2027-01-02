-- ============================================================================
-- Sapling (AP Care) — Base Schema (pre-2026-12-18 baseline)
-- Enables replaying ALL migrations in supabase/migrations/ from an empty
-- PostgreSQL / Supabase database cleanly in chronological order.
-- Safe no-op on already-migrated databases where core.settings already exists.
-- ============================================================================

do $base$
begin
  if to_regclass('core.settings') is not null then
    raise notice 'Base schema already migrated to core/early_years; skipping 00000000000000_base_schema.sql.';
    return;
  end if;

  create extension if not exists pgcrypto with schema extensions;
  create extension if not exists "uuid-ossp" with schema extensions;

  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace where n.nspname = 'public' and t.typname = 'user_role') then
    create type public.user_role as enum ('site_owner', 'setting_manager_dsl', 'floor_practitioner', 'guardian', 'candidate', 'parent', 'manager');
  end if;

  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace where n.nspname = 'public' and t.typname = 'uk_ie_territory') then
    create type public.uk_ie_territory as enum ('england', 'scotland', 'wales', 'ni', 'ireland');
  end if;

  create table if not exists public."settings" (
    "id" uuid default gen_random_uuid() not null,
    "name" text,
    "territory" public.uk_ie_territory default 'england'::public.uk_ie_territory,
    "regulator_urn" text,
    "currency_symbol" text default '£'::text,
    "is_approved" boolean default false,
    "created_at" timestamp with time zone default now(),
    "sleep_check_interval_minutes" integer default 10,
    "dsl_name" text,
    "screen_use_policy_acknowledged" boolean default false,
    "screen_use_policy_notes" text,
    primary key ("id")
  );

  create table if not exists public."rooms" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "name" text,
    "age_band" text,
    "target_ratio" integer,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."profiles" (
    "id" uuid not null,
    "setting_id" uuid,
    "full_name" text,
    "email" text,
    "role" public.user_role default 'guardian'::public.user_role,
    "preferred_language" text default 'en'::text,
    "vetting_reference" text,
    "vetting_verified" boolean default false,
    "created_at" timestamp with time zone default now(),
    "linked_child_ids" jsonb default '[]'::jsonb,
    primary key ("id")
  );

  create table if not exists public."children" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "room_id" uuid,
    "guardian_id" uuid,
    "first_name" text,
    "last_name" text,
    "date_of_birth" date,
    "allergies" text default 'None'::text,
    "funding_code" text,
    "created_at" timestamp with time zone default now(),
    "is_archived" boolean default false,
    "leaver_date" date,
    "retention_until_date" date,
    "checked_in" boolean default false,
    "checked_in_at" text,
    "eypp" boolean default false,
    "daf" boolean default false,
    "expected_days" jsonb default '["Mon", "Tue", "Wed"]'::jsonb,
    "guardian_name" text,
    "guardian_phone" text,
    "emergency_contact" text,
    "archived" boolean default false,
    "authorised_collectors" jsonb default '[]'::jsonb,
    "parents_details" jsonb default '[]'::jsonb,
    "lives_with" text,
    "emergency_contacts" jsonb default '[]'::jsonb,
    "weaning_stage" text,
    "other_pr_contacts" jsonb default '[]'::jsonb,
    "authorised_collectors_structured" jsonb default '[]'::jsonb,
    "key_person_name" text,
    "backup_key_person_name" text,
    "key_person_scr_id" uuid,
    "backup_key_person_scr_id" uuid,
    "allergies_structured" jsonb default '[]'::jsonb,
    "key_person_id" uuid,
    "collection_pin" text,
    "pickup_pin" text,
    primary key ("id")
  );

  create table if not exists public."absence_follow_ups" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "absence_date" date default CURRENT_DATE,
    "contact_attempted_at" timestamp with time zone default now(),
    "contacted_by" text,
    "contact_method" text default 'Phone'::text,
    "outcome" text,
    "escalated_to_dsl" boolean default false,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."accident_reports" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_label" text,
    "injury_summary" text,
    "first_aid_given" text,
    "guardian_signed" boolean default false,
    "signed_by_name" text,
    "created_at" timestamp with time zone default now(),
    "child_id" uuid,
    "incident_type" text default 'Accident / Injury'::text,
    "location" text default 'Main Room'::text,
    "incident_date" text,
    "staff_involved" text,
    "witnesses" text,
    "parent_notified_details" text,
    "follow_up_action" text,
    "review_notes" text,
    "photo_evidence_label" text,
    "date" text,
    "time" text,
    "description" text,
    "first_aid" text,
    "parent_informed" boolean default false,
    "serious_ofsted" boolean default false,
    "ofsted_deadline" text,
    "staff_name" text,
    "accident_date" text,
    "accident_time" text,
    "parent_informed_at" text,
    "parent_informed_by" text,
    "parent_informed_method" text,
    "ofsted_notified_at" date,
    "ofsted_reference" text,
    "agency_advice" text,
    "amendments" jsonb default '[]'::jsonb,
    "ofsted_notifiable" boolean default false,
    "ofsted_notified_by" text,
    primary key ("id")
  );

  create table if not exists public."activity_completions" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "activity_id" text,
    "activity_title" text,
    "shared_with_parent" boolean default false,
    "completed_date" date default CURRENT_DATE,
    "outcome_note" text,
    "parent_feedback" text,
    "recorded_by" uuid,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."audit_logs" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "actor_name" text,
    "category" text,
    "action_description" text,
    "legal_basis" text,
    "integrity_hash" text,
    "created_at" timestamp with time zone default now(),
    "timestamp" text,
    "entry_hash" text,
    primary key ("id")
  );

  create table if not exists public."bank_shifts" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "room_name" text,
    "shift_window" text,
    "hourly_rate" numeric,
    "accepted_by" uuid,
    "status" text default 'Open'::text,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."child_attendance" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "room_id" uuid,
    "signed_in_at" timestamp with time zone default now(),
    "signed_in_by" uuid,
    "signed_out_at" timestamp with time zone,
    "signed_out_by" uuid,
    "collected_by" text,
    "created_at" timestamp with time zone default now(),
    "override_used" boolean default false,
    "override_reason" text,
    "photo_id_checked" boolean default false,
    "dsl_alerted" boolean default false,
    "signed_out_time_unknown" boolean default false,
    primary key ("id")
  );

  create table if not exists public."child_collection_pins" (
    "child_id" uuid not null,
    "setting_id" uuid,
    "pin_hash" text,
    "failed_attempts" integer default 0,
    "locked_until" timestamp with time zone,
    "updated_at" timestamp with time zone default now(),
    primary key ("child_id")
  );

  create table if not exists public."child_observations" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "ilp_plan_id" uuid,
    "framework_used" text default 'EYFS 2026'::text,
    "developmental_area" text,
    "developmental_statement" text,
    "send_area" text,
    "what_child_can_do" text,
    "finding_difficult" text,
    "next_steps" text,
    "parent_carer_contribution" text,
    "evidence_attachment_label" text,
    "created_by" uuid,
    "created_at" timestamp with time zone default now(),
    "evidence_file_url" text,
    "coetl_tags" text[] default '{}'::text[],
    "source_type" text default 'practitioner'::text,
    "approval_status" text default 'approved'::text,
    "observation_date" date,
    "notice" text,
    "recognise" text,
    "respond" text,
    "reflect" text,
    "parent_voice_category" text,
    "flag_for_discussion" boolean default false,
    "barrier_note" text,
    "linked_ilp_id" text,
    "practitioner" text,
    "amendments" jsonb default '[]'::jsonb,
    primary key ("id")
  );

  create table if not exists public."custom_activities" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "title" text,
    "primary_area" text,
    "other_areas" text,
    "age_range" text default 'Babies, Toddlers & Pre-School'::text,
    "setting_or_home" text default 'Both Setting & Home'::text,
    "indoor_outdoor" text default 'Indoor & Outdoor'::text,
    "cost_tier" text default 'Free / Low-Cost'::text,
    "season_tag" text default 'All Year'::text,
    "send_areas" text[] default '{}'::text[],
    "coetl_tags" text[] default '{}'::text[],
    "resources" text[] default '{}'::text[],
    "how_to_do_it" text,
    "what_it_supports" text[] default '{}'::text[],
    "questions_to_ask" text[] default '{}'::text[],
    "adaptations" text,
    "framework_links" text[] default '{}'::text[],
    "parent_home_tip" text,
    "created_by" uuid,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."daily_logs" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "logged_by" uuid,
    "log_type" text,
    "note" text,
    "statutory_basis" text,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."extra_session_requests" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "requested_session" text,
    "fee" numeric default 68.00,
    "status" text default 'Pending'::text,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."eypp_records" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "funding_stream" text default 'EYPP'::text,
    "funding_period" text default 'Academic Year 2026/27'::text,
    "eligibility_status" text default 'Eligible'::text,
    "funding_received" numeric default 0,
    "funding_spent" numeric default 0,
    "planned_spending" text,
    "purchased_items" text,
    "intended_outcomes" text,
    "impact_evidence" text,
    "review_date" date,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."ilp_plans" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "template_source" text default 'Built-In SEND Template'::text,
    "area_of_need" text,
    "strengths" text,
    "targets" text,
    "strategies" text,
    "provision_summary" text,
    "responsible_lead" text,
    "review_date" date,
    "review_outcome" text,
    "apdr_stage" text default 'Assess'::text,
    "is_archived" boolean default false,
    "created_at" timestamp with time zone default now(),
    "desired_outcomes" text,
    "cycle_number" integer default 1,
    "previous_cycle_id" text,
    "assess" jsonb default '{}'::jsonb,
    "plan" jsonb default '{}'::jsonb,
    "do_stage" jsonb default '{}'::jsonb,
    "review" jsonb default '{}'::jsonb,
    "history" jsonb default '[]'::jsonb,
    primary key ("id")
  );

  create table if not exists public."ilp_reviews" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "ilp_plan_id" uuid,
    "stage_completed" text,
    "outcome_summary" text,
    "next_steps" text,
    "reviewed_by" text,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."invoices" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "guardian_id" uuid,
    "invoice_number" text,
    "family_label" text,
    "gross_fee" numeric default 0,
    "funded_deduction" numeric default 0,
    "tfc_credit" numeric default 0,
    "net_due" numeric default 0,
    "status" text default 'Issued'::text,
    "created_at" timestamp with time zone default now(),
    "billing_period" text,
    "line_items" jsonb default '[]'::jsonb,
    "payments_received" jsonb default '[]'::jsonb,
    primary key ("id")
  );

  create table if not exists public."medication_consents" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" text,
    "medicine_name" text,
    "authorised_dose" text,
    "reason" text,
    "start_date" text,
    "end_date" text,
    "signed_by_parent" text,
    "recorded_at" text,
    "created_at" timestamp with time zone default now(),
    "dose_times" jsonb default '[]'::jsonb,
    "frequency" text,
    "dose_amount" numeric,
    "dose_unit" text,
    "min_interval_hours" numeric,
    "valid_from" text,
    "valid_to" text,
    "is_prescribed" boolean default false,
    "prescriber_type" text,
    "max_doses_per_24h" integer,
    "voided_at" timestamp with time zone,
    "voided_by" uuid,
    "void_reason" text,
    primary key ("id")
  );

  create table if not exists public."medication_logs" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_label" text,
    "medication_name" text,
    "dosage" text,
    "administered_by" text,
    "witnessed_by" text,
    "created_at" timestamp with time zone default now(),
    "child_id" uuid,
    "consent_id" text,
    "medicine_name" text,
    "dose_given" text,
    "time_given" text,
    "parent_informed_at" text,
    "dose_amount" numeric,
    "dose_unit" text,
    "voided_at" timestamp with time zone,
    "voided_by" uuid,
    "void_reason" text,
    "is_limit_override" boolean default false,
    "override_reason" text,
    "override_recorded_by" text,
    primary key ("id")
  );

  create table if not exists public."messages" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "sender_id" uuid,
    "sender_name" text,
    "sender_role" text,
    "message_text" text,
    "created_at" timestamp with time zone default now(),
    "recipient_user_id" uuid,
    "recipient_name" text,
    "is_internal_note" boolean default false,
    primary key ("id")
  );

  create table if not exists public."one_page_profiles" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "version_number" integer default 1,
    "is_current" boolean default true,
    "preferred_name" text,
    "photo_label" text,
    "admired_qualities" text,
    "important_to_me" text,
    "how_i_communicate" text,
    "how_best_to_support" text,
    "things_i_find_difficult" text,
    "calming_strategies" text,
    "child_and_family_views" text,
    "updated_by" text,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."parent_child_links" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "parent_user_id" uuid,
    "child_id" uuid,
    "relationship" text default 'Parent / Carer'::text,
    "created_at" timestamp with time zone default now(),
    "revoked_at" timestamp with time zone,
    "revoked_by" uuid,
    primary key ("id")
  );

  create table if not exists public."provision_records" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "provision_tier" text,
    "support_description" text,
    "rationale" text,
    "provider_name" text,
    "frequency" text,
    "duration" text,
    "impact_status" text default 'Emerging / Monitoring'::text,
    "created_at" timestamp with time zone default now(),
    "area_of_need" text default 'Communication and Interaction'::text,
    "intended_outcomes" text,
    "start_date" date,
    "review_date" date,
    "cost_amount" numeric default 0,
    "evidence_of_impact" text,
    primary key ("id")
  );

  create table if not exists public."roll_call_entries" (
    "roll_call_id" uuid not null,
    "child_id" uuid not null,
    "accounted_at" timestamp with time zone,
    primary key ("roll_call_id", "child_id")
  );

  create table if not exists public."roll_calls" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "started_at" timestamp with time zone default now(),
    "started_by" uuid,
    "ended_at" timestamp with time zone,
    "is_drill" boolean default true,
    "created_at" timestamp with time zone default now(),
    "staff_accounted" jsonb default '[]'::jsonb,
    "visitors_accounted" jsonb default '[]'::jsonb,
    "staff_entries" jsonb default '[]'::jsonb,
    "visitor_entries" jsonb default '[]'::jsonb,
    "early_end_reason" text,
    "unaccounted_children" integer default 0,
    "unaccounted_staff" integer default 0,
    "unaccounted_visitors" integer default 0,
    primary key ("id")
  );

  create table if not exists public."safeguarding_records" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_initials" text,
    "anatomical_zone" text,
    "chronology_note" text,
    "recorded_by" uuid,
    "created_at" timestamp with time zone default now(),
    "child_id" uuid,
    "incident_date" date default CURRENT_DATE,
    "category" text default 'Observation / Concern'::text,
    "action_taken" text,
    "referrals" jsonb default '{}'::jsonb,
    "outcome" text,
    "status" text default 'Open'::text,
    "chronology" jsonb default '[]'::jsonb,
    "is_allegation" boolean default false,
    "ofsted_allegation_deadline" date,
    "ofsted_allegation_notified_at" date,
    "ofsted_allegation_ref" text,
    "referrals_checked_at" timestamp with time zone,
    "referrals_checked_by" text,
    "closed_at" timestamp with time zone,
    "closed_by" text,
    primary key ("id")
  );

  create table if not exists public."scr_entries" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "staff_name" text,
    "staff_role" text,
    "vetting_ref" text,
    "pfa_expiry" text default 'Active'::text,
    "sg_expiry" text default 'Active'::text,
    "verified_by" text,
    "created_at" timestamp with time zone default now(),
    "room_id" uuid,
    "qualification_level" text,
    "date_qualified" date,
    "start_date" date,
    "has_qts_eyps_eyts" boolean default false,
    "dbs_check_date" date,
    "dbs_obtained_by" text,
    "identity_checked" boolean default false,
    "references_verified" boolean default false,
    "supervised_only" boolean default false,
    "pfa_issue_date" date,
    "pfa_expiry_date" date,
    "sg_training_date" date,
    "archived" boolean default false,
    "archived_at" timestamp with time zone,
    "archived_by" uuid,
    primary key ("id")
  );

  create table if not exists public."senco_cycles" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" uuid,
    "area_of_need" text,
    "stage" text,
    "target_outcome" text,
    "review_date" date,
    "updated_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."setting_frameworks" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "framework_mode" text default 'birth_to_5_matters'::text,
    "custom_framework_title" text,
    "custom_ilp_template_notes" text,
    "updated_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."sleep_checks" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "sleep_log_id" uuid,
    "checked_at" timestamp with time zone default now(),
    "checked_by" uuid,
    "position" text,
    "breathing_normal" boolean,
    "adult_in_room_confirmed" boolean,
    "cot_empty_confirmed" boolean,
    "notes" text,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."sleep_logs" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_label" text,
    "cot_identifier" text,
    "sleep_position" text default 'Supine (On Back) ✓'::text,
    "last_check_summary" text,
    "is_active" boolean default true,
    "created_at" timestamp with time zone default now(),
    "started_at" text,
    "last_check_at" text,
    "ended_at" text,
    "adult_in_room_verified" boolean default true,
    "breathing_normal" boolean default true,
    "position" text default 'On back (Clear cot)'::text,
    "staff_name" text,
    "child_id" uuid,
    "policy_interval_minutes" integer,
    primary key ("id")
  );

  create table if not exists public."staff_attendance" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "staff_id" uuid,
    "room_id" uuid,
    "signed_in_at" timestamp with time zone default now(),
    "signed_out_at" timestamp with time zone,
    "created_at" timestamp with time zone default now(),
    "signed_out_time_unknown" boolean default false,
    primary key ("id")
  );

  create table if not exists public."two_year_checks" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "child_id" text,
    "completed_date" text,
    "practitioner" text,
    "parents_voice" jsonb default '{}'::jsonb,
    "prime_areas" jsonb default '{}'::jsonb,
    "areas_less_than_expected" text,
    "delay_concerns" text,
    "planned_strategies" text,
    "health_visitor_date" text,
    "linked_apdr_id" text,
    "history" jsonb default '[]'::jsonb,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create table if not exists public."visitor_logs" (
    "id" uuid default gen_random_uuid() not null,
    "setting_id" uuid,
    "visitor_name" text,
    "organisation" text,
    "purpose" text default 'Visitor'::text,
    "dbs_checked" boolean default false,
    "escorted_only" boolean default true,
    "visiting_room_id" uuid,
    "signed_in_by" uuid,
    "signed_in_at" timestamp with time zone default now(),
    "signed_out_at" timestamp with time zone,
    "signed_out_by" uuid,
    "created_at" timestamp with time zone default now(),
    primary key ("id")
  );

  create or replace function public.current_user_role()
  returns public.user_role language sql stable security definer set search_path = public as $$
    select role from public.profiles where id = auth.uid() limit 1;
  $$;

  create or replace function public.current_user_setting()
  returns uuid language sql stable security definer set search_path = public as $$
    select setting_id from public.profiles where id = auth.uid() limit 1;
  $$;

  create or replace function public.apcare_setting_id()
  returns uuid language sql stable security definer set search_path = public as $$
    select setting_id from public.profiles where id = auth.uid() limit 1;
  $$;

  create or replace function public.apcare_is_staff()
  returns boolean language sql stable security definer set search_path = public as $$
    select exists (
      select 1 from public.profiles
      where id = auth.uid()
        and setting_id is not null
        and role::text in ('site_owner', 'setting_manager_dsl', 'manager', 'floor_practitioner')
    );
  $$;

  create or replace function public.apcare_user_role()
  returns text language sql stable security definer set search_path = public as $$
    select coalesce(role::text, 'floor_practitioner') from public.profiles where id = auth.uid() limit 1;
  $$;

  create or replace function public.apcare_is_parent()
  returns boolean language sql stable security definer set search_path = public as $$
    select lower(coalesce(public.apcare_user_role(), '')) = 'parent';
  $$;

  create or replace function public.apcare_parent_can_access_child(p_child_id uuid)
  returns boolean language sql stable security definer set search_path = public as $$
    select exists (
      select 1 from public.parent_child_links pcl
      where pcl.child_id = p_child_id and pcl.parent_user_id = auth.uid()
    );
  $$;

  create or replace function public.apcare_prevent_delete()
  returns trigger language plpgsql set search_path = public as $$
  begin
    raise exception 'Records in % cannot be deleted. Use void with a reason instead.', tg_table_name;
  end;
  $$;

  CREATE OR REPLACE FUNCTION public.void_medication_record(p_table_name text, p_record_id uuid, p_reason text)
   RETURNS jsonb
   LANGUAGE plpgsql
   SECURITY DEFINER
   SET search_path TO 'public', 'extensions'
  AS $fn$
  declare
    v_setting_id uuid := public.apcare_setting_id();
    v_role text := lower(coalesce(public.apcare_user_role(), ''));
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
    from public.profiles where id = auth.uid();
  
    if p_table_name = 'medication_logs' then
      update public.medication_logs
      set voided_at = v_now,
          voided_by = auth.uid(),
          void_reason = v_reason
      where id = p_record_id and setting_id = v_setting_id and voided_at is null
      returning to_jsonb(medication_logs.*) into v_result;
    elsif p_table_name = 'medication_consents' then
      update public.medication_consents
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
  
    insert into public.audit_logs (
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
  $fn$
  ;

  CREATE OR REPLACE FUNCTION public.verify_child_collection_pin(p_child_id uuid, p_pin text)
   RETURNS jsonb
   LANGUAGE plpgsql
   SECURITY DEFINER
   SET search_path TO 'public', 'extensions'
  AS $fn$
  declare
    v_row public.child_collection_pins%rowtype;
  begin
    select * into v_row
    from public.child_collection_pins
    where child_id = p_child_id
      and setting_id = public.apcare_setting_id();
  
    if not found then
      return jsonb_build_object('ok', false, 'locked', false, 'reason', 'PIN not configured. Ask a manager to reset it.');
    end if;
  
    if v_row.locked_until is not null and v_row.locked_until > now() then
      return jsonb_build_object('ok', false, 'locked', true, 'reason', 'PIN locked after 5 wrong attempts. Manager must reset.');
    end if;
  
    if v_row.pin_hash = crypt(coalesce(p_pin, ''), v_row.pin_hash) then
      update public.child_collection_pins
      set failed_attempts = 0, locked_until = null, updated_at = now()
      where child_id = p_child_id;
      return jsonb_build_object('ok', true, 'locked', false);
    end if;
  
    update public.child_collection_pins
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
  $fn$
  ;

  CREATE OR REPLACE FUNCTION public.record_medication_dose_safe(p_consent_id uuid, p_dose_amount numeric, p_dose_unit text, p_witnessed_by text DEFAULT NULL::text, p_parent_informed_at timestamp with time zone DEFAULT NULL::timestamp with time zone)
   RETURNS jsonb
   LANGUAGE plpgsql
   SECURITY DEFINER
   SET search_path TO 'public', 'extensions'
  AS $fn$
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
  $fn$
  ;

  CREATE OR REPLACE FUNCTION public.sign_out_child_safe(p_attendance_id uuid, p_child_id uuid, p_collector_name text, p_pin text DEFAULT NULL::text, p_override boolean DEFAULT false, p_override_reason text DEFAULT NULL::text, p_photo_id_checked boolean DEFAULT false)
   RETURNS jsonb
   LANGUAGE plpgsql
   SECURITY DEFINER
   SET search_path TO 'public', 'extensions'
  AS $fn$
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
  $fn$
  ;

  CREATE OR REPLACE FUNCTION public.start_sleep_session_safe(p_child_id uuid, p_cot_identifier text)
   RETURNS jsonb
   LANGUAGE plpgsql
   SECURITY DEFINER
   SET search_path TO 'public', 'extensions'
  AS $fn$
  declare
    v_setting_id uuid := public.apcare_setting_id();
    v_cot text := btrim(coalesce(p_cot_identifier, ''));
    v_child public.children%rowtype;
    v_actor_name text;
    v_interval integer := 10;
    v_now timestamptz := now();
    v_today date := (now() at time zone 'Europe/London')::date;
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
  
    if v_child.date_of_birth is not null and v_today <= (v_child.date_of_birth + interval '12 months')::date then
      if not public.apcare_is_clear_cot_identifier(v_cot) then
        raise exception 'Babies 12 months and under must sleep in a clear cot — sleep mats are blocked (EYFS 2026 para 3.86).';
      end if;
    end if;
  
    if not exists (
      select 1 from public.child_attendance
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
  $fn$
  ;

  CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
   RETURNS trigger
   LANGUAGE plpgsql
  AS $fn$
  begin
    raise exception 'AP Care Compliance Rule: Audit trail records are immutable and cannot be updated or deleted.';
  end;
  $fn$
  ;

  CREATE OR REPLACE FUNCTION public.prevent_statutory_child_deletion()
   RETURNS trigger
   LANGUAGE plpgsql
  AS $fn$
  begin
    if old.is_archived = true and old.retention_until_date is not null and old.retention_until_date > current_date then
      raise exception 'AP Care Statutory Retention Rule: Archived child records are locked until % (Age 25 Limitation Act retention) and cannot be deleted.', old.retention_until_date;
    end if;
    return old;
  end;
  $fn$
  ;

  -- Enable RLS and grant base authenticated access (tightened by apcare_limit in 20270101000000)
  declare
    v_tbl text;
  begin
    for v_tbl in
      select tablename from pg_tables where schemaname = 'public'
    loop
      execute format('alter table public.%I enable row level security', v_tbl);
      execute format('grant select, insert, update on public.%I to authenticated', v_tbl);
      if v_tbl <> 'child_collection_pins' then
        execute format('drop policy if exists base_authenticated_access on public.%I', v_tbl);
        execute format('create policy base_authenticated_access on public.%I for all to authenticated using (true) with check (true)', v_tbl);
      end if;
    end loop;
  end;

  -- Ensure supabase_realtime publication includes all 7 floor tables before schema split
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.roll_calls; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.staff_attendance; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.child_attendance; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.medication_logs; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.roll_call_entries; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.sleep_checks; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.sleep_logs; exception when duplicate_object then null; end;
  end if;
end
$base$;
