-- ============================================================================
-- Sapling (AP Care) — Toggle Mandatory Leader 2FA (Brief Q3) OFF for pre-pilot
-- Keeps all tested leader-2FA database logic in place behind a single switch:
--   core.apcare_enforce_leader_mfa() -> currently returns FALSE.
-- To re-enable mandatory leader 2FA before a real pilot:
--   1. Run: CREATE OR REPLACE FUNCTION core.apcare_enforce_leader_mfa()
--           RETURNS boolean LANGUAGE sql IMMUTABLE
--           SET search_path = core, early_years, extensions AS $$ select true; $$;
--   2. Set VITE_ENFORCE_LEADER_MFA=true in Vercel environment variables & redeploy.
-- Note: Platform Administrators (core.apcare_is_platform_admin) ALWAYS require aal2.
-- ============================================================================

begin;

create or replace function core.apcare_enforce_leader_mfa()
returns boolean
language sql
immutable
set search_path = core, early_years, extensions
as $$
  select false;
$$;

create or replace function core.apcare_is_dsl()
returns boolean
language sql
stable
security definer
set search_path = core, early_years, extensions
as $$
  select (not core.apcare_enforce_leader_mfa() or core.apcare_two_step_done())
    and exists (
      select 1 from core.profiles
      where id = auth.uid()
        and setting_id is not null
        and role::text in ('site_owner', 'setting_manager_dsl')
    );
$$;

create or replace function core.apcare_is_manager()
returns boolean
language sql
stable
security definer
set search_path = core, early_years, extensions
as $$
  select (not core.apcare_enforce_leader_mfa() or core.apcare_two_step_done())
    and exists (
      select 1 from core.profiles
      where id = auth.uid()
        and setting_id is not null
        and role::text in ('site_owner', 'setting_manager_dsl', 'manager')
    );
$$;

create or replace function core.apcare_is_staff()
returns boolean
language sql
stable
security definer
set search_path = core, early_years, extensions
as $$
  select exists (
    select 1 from core.profiles
    where id = auth.uid()
      and setting_id is not null
      and (
        role::text = 'floor_practitioner'
        or (
          role::text in ('site_owner', 'setting_manager_dsl', 'manager')
          and (not core.apcare_enforce_leader_mfa() or core.apcare_two_step_done())
        )
      )
  );
$$;

commit;

notify pgrst, 'reload schema';
