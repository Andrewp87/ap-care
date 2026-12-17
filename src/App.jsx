-- ============================================================================
-- AP Care — Round 2, Stage R2-3 Migration
-- 1. Structured dose amounts, units, minimum intervals, prescriber details,
--    and validity dates on medication_consents & medication_logs.
-- 2. EYFS time-of-accident and parent-informed columns on accident_reports.
-- Safe & idempotent: all new columns are nullable or have safe defaults.
-- ============================================================================

-- 1. MEDICATION CONSENTS: structured dose, interval, prescriber & validity
alter table public.medication_consents
  add column if not exists dose_amount numeric,
  add column if not exists dose_unit text,
  add column if not exists min_interval_hours numeric,
  add column if not exists is_prescribed boolean not null default false,
  add column if not exists prescriber_role text,
  add column if not exists valid_from date,
  add column if not exists valid_to date;

-- 2. MEDICATION LOGS: structured dose amount & unit
alter table public.medication_logs
  add column if not exists dose_amount numeric,
  add column if not exists dose_unit text;

-- 3. ACCIDENT REPORTS: EYFS time of accident & parent-informed details
-- (injury_summary, first_aid_given, child_label already exist as NOT NULL)
alter table public.accident_reports
  add column if not exists accident_time text,
  add column if not exists parent_informed_date date,
  add column if not exists parent_informed_time text,
  add column if not exists parent_informed_by text;
