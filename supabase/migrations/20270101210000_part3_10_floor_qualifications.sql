-- AP Care Part 3.10: Include qualification_level in get_floor_pfa_status()
-- so all staff on the Floor screen can see EYFS 2026 para 3.48–3.51
-- Level 2 / Level 3 qualification warnings without exposing SCR vetting fields.

begin;

drop function if exists public.get_floor_pfa_status();

create or replace function public.get_floor_pfa_status()
returns table(
  id uuid,
  staff_name text,
  staff_role text,
  pfa_status text,
  pfa_expiry_date date,
  supervised_only boolean,
  has_qts_eyps_eyts boolean,
  qualification_level text,
  archived boolean
)
language sql
stable
security definer
set search_path to 'public', 'extensions'
as $$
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
  from public.scr_entries s
  where s.setting_id = public.apcare_setting_id()
    and public.apcare_is_staff()
    and coalesce(s.archived, false) = false
  order by s.staff_name asc;
$$;

revoke execute on function public.get_floor_pfa_status() from public, anon;
grant execute on function public.get_floor_pfa_status() to authenticated;

notify pgrst, 'reload schema';

commit;
