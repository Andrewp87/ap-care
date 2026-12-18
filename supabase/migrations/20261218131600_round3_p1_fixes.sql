-- Round 3 P1 Fixes (already applied via Supabase SQL Editor on 18 Dec 2026)

BEGIN;

-- 1. medication_consents
ALTER TABLE public.medication_consents
  ADD COLUMN IF NOT EXISTS dose_amount numeric,
  ADD COLUMN IF NOT EXISTS dose_unit text,
  ADD COLUMN IF NOT EXISTS min_interval_hours numeric,
  ADD COLUMN IF NOT EXISTS valid_from text,
  ADD COLUMN IF NOT EXISTS valid_to text,
  ADD COLUMN IF NOT EXISTS is_prescribed boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS prescriber_type text;

UPDATE public.medication_consents
SET
  valid_from = COALESCE(valid_from, NULLIF(btrim(start_date), '')),
  valid_to   = COALESCE(valid_to, NULLIF(btrim(end_date), ''))
WHERE (valid_from IS NULL AND start_date IS NOT NULL)
   OR (valid_to IS NULL AND end_date IS NOT NULL);

-- 2. medication_logs
ALTER TABLE public.medication_logs
  ADD COLUMN IF NOT EXISTS dose_amount numeric,
  ADD COLUMN IF NOT EXISTS dose_unit text;

-- 3. accident_reports (injury_summary already exists)
ALTER TABLE public.accident_reports
  ADD COLUMN IF NOT EXISTS accident_date text,
  ADD COLUMN IF NOT EXISTS accident_time text,
  ADD COLUMN IF NOT EXISTS parent_informed_at text,
  ADD COLUMN IF NOT EXISTS parent_informed_by text;

UPDATE public.accident_reports
SET
  accident_date = COALESCE(accident_date, NULLIF(btrim(incident_date), ''), NULLIF(btrim(date), '')),
  accident_time = COALESCE(accident_time, NULLIF(btrim(time), ''))
WHERE (accident_date IS NULL AND (incident_date IS NOT NULL OR date IS NOT NULL))
   OR (accident_time IS NULL AND time IS NOT NULL);

-- 4. Collection PIN RPCs (fix regex, NULL check, and search_path for pgcrypto)
CREATE OR REPLACE FUNCTION public.set_child_collection_pin(p_child_id uuid, p_pin text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO public, extensions
AS $function$
declare
  v_setting_id uuid;
begin
  if p_pin is null or p_pin !~ '^[0-9]{4}$' then
    raise exception 'Collection PIN must be exactly 4 digits.';
  end if;

  select setting_id into v_setting_id
  from public.children
  where id = p_child_id
    and setting_id = public.apcare_setting_id();

  if v_setting_id is null then
    raise exception 'Child not found in current setting.';
  end if;

  insert into public.child_collection_pins (child_id, setting_id, pin_hash, failed_attempts, locked_until, updated_at)
  values (p_child_id, v_setting_id, crypt(p_pin, gen_salt('bf')), 0, null, now())
  on conflict (child_id) do update
  set pin_hash = excluded.pin_hash,
      failed_attempts = 0,
      locked_until = null,
      updated_at = now();

  -- Temporary dual-write so legacy sign-out checks remain in sync until Stage 3 soak finishes
  update public.children
  set pickup_pin = p_pin,
      collection_pin = p_pin
  where id = p_child_id;
end;
$function$;

CREATE OR REPLACE FUNCTION public.verify_child_collection_pin(p_child_id uuid, p_pin text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO public, extensions
AS $function$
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
$function$;

GRANT EXECUTE ON FUNCTION public.set_child_collection_pin(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.verify_child_collection_pin(uuid, text) TO authenticated;

-- Reload PostgREST schema cache
NOTIFY pgrst, 'reload schema';

COMMIT;
