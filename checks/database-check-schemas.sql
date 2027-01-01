-- Sapling (AP Care Early Years & Clubs) — Schema-aware database security check.
-- Read-only: changes nothing. Run in the Supabase SQL editor after moving tables
-- and functions into `core` and `early_years`.

with checks as (
  select 1 as n, 'Row-level security is on for every table in core and early_years' as chk,
    coalesce((select string_agg(schemaname || '.' || tablename, ', ')
      from pg_tables where schemaname in ('core', 'early_years') and not rowsecurity), '') as prob
  union all
  select 2, 'Every table in core and early_years (except child_collection_pins) has apcare_limit',
    coalesce((select string_agg(t.schemaname || '.' || t.tablename, ', ')
      from pg_tables t
      where t.schemaname in ('core', 'early_years') and t.tablename <> 'child_collection_pins'
        and not exists (
          select 1 from pg_policies p
          where p.schemaname = t.schemaname and p.tablename = t.tablename
            and p.policyname = 'apcare_limit' and p.permissive = 'RESTRICTIVE'
        )), '')
  union all
  select 3, 'Zero app tables remain in public schema',
    coalesce((select string_agg(tablename, ', ') from pg_tables where schemaname = 'public'), '')
  union all
  select 4, 'No app user (anon/authenticated) can DELETE or TRUNCATE in core or early_years',
    coalesce((select string_agg(table_schema || '.' || table_name || ':' || grantee || ':' || privilege_type, ', ')
      from information_schema.role_table_grants
      where table_schema in ('core', 'early_years')
        and grantee in ('anon', 'authenticated')
        and privilege_type in ('DELETE', 'TRUNCATE')), '')
  union all
  select 5, 'anon has zero schema USAGE on core and early_years',
    coalesce((select string_agg(nspname, ', ')
      from pg_namespace
      where nspname in ('core', 'early_years')
        and has_schema_privilege('anon', nspname, 'USAGE')), '')
  union all
  select 6, 'Every SECURITY DEFINER function in core/early_years has a fixed search_path',
    coalesce((select string_agg(n.nspname || '.' || p.proname, ', ')
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname in ('core', 'early_years') and p.prosecdef
        and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')), '')
  union all
  select 7, 'No function in core/early_years still references public. schema',
    coalesce((select string_agg(n.nspname || '.' || p.proname, ', ')
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname in ('core', 'early_years') and p.prokind = 'f'
        and pg_get_functiondef(p.oid) ~* '\mpublic\.'), '')
  union all
  select 8, 'Realtime publication includes all 7 floor tables across core and early_years',
    case when (
      select count(*) from pg_publication_tables
      where pubname = 'supabase_realtime'
        and (schemaname, tablename) in (
          ('core', 'roll_calls'),
          ('core', 'staff_attendance'),
          ('early_years', 'child_attendance'),
          ('early_years', 'medication_logs'),
          ('early_years', 'roll_call_entries'),
          ('early_years', 'sleep_checks'),
          ('early_years', 'sleep_logs')
        )
    ) = 7 then '' else 'Missing one or more floor tables in supabase_realtime publication' end
)
select n as "#",
  case when prob = '' then 'PASS' else 'FAIL' end as result,
  chk as check,
  prob as problem
from checks
order by n;
