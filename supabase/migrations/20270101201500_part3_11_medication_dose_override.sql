-- AP Care Part 3.11: Manager-only truthful recording of a medication dose
-- already given outside consent limits, with mandatory reason and clear marking.

begin;

alter table public.medication_logs
  add column if not exists is_limit_override boolean not null default false,
  add column if not exists override_reason text,
  add column if not exists override_recorded_by text;

create or replace function public.record_medication_dose_override_safe(
  p_consent_id uuid,
  p_dose_amount numeric,
  p_dose_unit text,
  p_witnessed_by text default null,
  p_parent_informed_at timestamptz default null,
  p_override_reason text default null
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
  v_consent public.medication_consents%rowtype;
  v_child public.children%rowtype;
  v_child_name text;
  v_reason text := btrim(coalesce(p_override_reason, ''));
  v_unit text := btrim(coalesce(p_dose_unit, ''));
  v_dose_text text;
  v_now timestamptz := now();
  v_inserted public.medication_logs%rowtype;
begin
  if not public.apcare_is_manager() or v_setting is null or v_uid is null then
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
  from public.medication_consents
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
  from public.profiles
  where id = v_uid;
  v_actor := coalesce(v_actor, 'Manager');

  select * into v_child
  from public.children
  where id::text = v_consent.child_id::text and setting_id = v_setting;

  v_child_name := coalesce(nullif(btrim(coalesce(v_child.first_name, '') || ' ' || coalesce(v_child.last_name, '')), ''), 'Child');
  v_dose_text := trim(to_char(p_dose_amount, 'FM999999990.####')) || case when v_unit <> '' then ' ' || v_unit else '' end;

  insert into public.medication_logs (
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

  insert into public.audit_logs (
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
$$;

revoke execute on function public.record_medication_dose_override_safe(uuid, numeric, text, text, timestamptz, text) from public, anon;
grant execute on function public.record_medication_dose_override_safe(uuid, numeric, text, text, timestamptz, text) to authenticated;

notify pgrst, 'reload schema';

commit;
