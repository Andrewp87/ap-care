-- AP Care Part 3.3: Allow saving accidents as "Not yet informed" and marking
-- parent informed later through a guarded, server-timestamped RPC while keeping
-- direct UPDATE on accident_reports revoked.

begin;

-- 1. DEFAULT NEW ACCIDENTS TO parent_informed = false ----------------------------------
alter table public.accident_reports
  alter column parent_informed set default false;

-- 2. INSERT GUARD: KEEP parent_informed FIELDS CONSISTENT ------------------------------
create or replace function public.apcare_guard_accident_insert()
returns trigger
language plpgsql
set search_path to 'public'
as $$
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
$$;

drop trigger if exists apcare_guard_accident_insert on public.accident_reports;
create trigger apcare_guard_accident_insert
  before insert on public.accident_reports
  for each row execute function public.apcare_guard_accident_insert();

-- 3. GUARDED RPC TO MARK PARENT INFORMED LATER -----------------------------------------
-- Keeps direct UPDATE on accident_reports revoked so injury/first-aid details can never
-- be altered after saving. Stamps server time and real staff name from profiles.
create or replace function public.mark_accident_parent_informed(
  p_accident_id uuid,
  p_guardian_signed boolean default false,
  p_signed_by_name text default null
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
  v_acc public.accident_reports%rowtype;
  v_updated public.accident_reports%rowtype;
  v_now timestamptz := now();
  v_signed_name text := nullif(btrim(coalesce(p_signed_by_name, '')), '');
  v_uk_stamp text := to_char(v_now at time zone 'Europe/London', 'YYYY-MM-DD HH24:MI');
begin
  if not public.apcare_is_staff() or v_setting is null or v_uid is null then
    raise exception 'Only nursery staff can mark a parent as informed.'
      using errcode = '42501';
  end if;

  select * into v_acc
  from public.accident_reports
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
  from public.profiles
  where id = v_uid;
  v_actor := coalesce(v_actor, 'Staff');

  update public.accident_reports
  set
    parent_informed = true,
    parent_informed_at = v_now::text,
    parent_informed_by = v_actor,
    parent_notified_details = format('%s by %s', v_uk_stamp, v_actor),
    guardian_signed = coalesce(p_guardian_signed, false),
    signed_by_name = v_signed_name
  where id = v_acc.id
  returning * into v_updated;

  insert into public.audit_logs (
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
$$;

revoke execute on function public.mark_accident_parent_informed(uuid, boolean, text) from public, anon;
grant execute on function public.mark_accident_parent_informed(uuid, boolean, text) to authenticated;

notify pgrst, 'reload schema';

commit;
