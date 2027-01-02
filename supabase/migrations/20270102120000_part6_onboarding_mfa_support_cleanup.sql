-- ============================================================================
-- Sapling (AP Care) — Part 6 Migration:
--   1. Drop the two legacy unhashed PIN columns on early_years.children
--      (collection_pin, pickup_pin — replaced by hashed early_years.child_collection_pins)
--   2. Brief Q3: Enforce two-step sign-in (aal2) at the database layer for
--      site_owner, setting_manager_dsl, and manager roles
--   3. Full Staff & Parent Onboarding + Parent-to-Child Linking:
--      - Shareable expiring invite_token & linked_child_ids on core.setting_invitations
--      - core.accept_setting_invitation(p_token) (email-matched, audit-logged)
--      - Soft-revokable early_years.parent_child_links (revoked_at/revoked_by)
--      - early_years.manage_list_parent_links(), link_parent_to_child(), unlink_parent_from_child()
--   4. Brief Q9: Time-limited, nursery-approved, read-only Support Access for
--      AP Care Platform Administrators (safeguarding strictly excluded)
--      - core.support_access_grants table (RLS + apcare_limit, zero DELETE grants)
--      - core.list_support_access_grants(), grant_support_access(), revoke_support_access()
--      - core.platform_active_support_grants(), early_years.platform_support_snapshot()
-- ============================================================================

begin;

-- ----------------------------------------------------------------------------
-- 1. Database Cleanup: Drop legacy unhashed PIN columns on early_years.children
-- ----------------------------------------------------------------------------
alter table early_years.children
  drop column if exists collection_pin,
  drop column if exists pickup_pin;

-- ----------------------------------------------------------------------------
-- 2. Brief Q3: Mandatory two-step sign-in (aal2) for nursery leaders
--    - floor_practitioner continues to work at aal1 or aal2
--    - site_owner, setting_manager_dsl, manager require core.apcare_two_step_done()
--    - Users at aal1 can still read their own core.profiles row (id = auth.uid())
--      so the app can present the 2FA setup/verification gate before loading data.
-- ----------------------------------------------------------------------------
create or replace function core.apcare_is_dsl()
returns boolean
language sql
stable
security definer
set search_path = core, early_years, extensions
as $$
  select core.apcare_two_step_done()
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
  select core.apcare_two_step_done()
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
          and core.apcare_two_step_done()
        )
      )
  );
$$;

-- ----------------------------------------------------------------------------
-- 3A. Shareable Invite Links & Self-Serve Invite Acceptance
-- ----------------------------------------------------------------------------
alter table core.setting_invitations
  add column if not exists invite_token text,
  add column if not exists expires_at timestamptz not null default (now() + interval '7 days'),
  add column if not exists accepted_at timestamptz,
  add column if not exists accepted_by_user_id uuid,
  add column if not exists linked_child_ids uuid[] not null default '{}'::uuid[];

update core.setting_invitations
set invite_token = encode(extensions.gen_random_bytes(24), 'hex')
where invite_token is null;

update core.setting_invitations
set linked_child_ids = array[child_id]
where child_id is not null
  and coalesce(array_length(linked_child_ids, 1), 0) = 0;

create unique index if not exists setting_invitations_invite_token_uidx
  on core.setting_invitations (invite_token)
  where invite_token is not null;

-- Keep 4-arg signature backwards-compatible by adding optional 5th param p_child_ids
drop function if exists core.create_setting_invitation(text, text, text, uuid);

create or replace function core.create_setting_invitation(
  p_email text,
  p_full_name text,
  p_role text,
  p_child_id uuid default null,
  p_child_ids uuid[] default null
)
returns core.setting_invitations
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_caller_role text := core.apcare_user_role();
  v_actor text;
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_name text := btrim(coalesce(p_full_name, ''));
  v_token text := encode(extensions.gen_random_bytes(24), 'hex');
  v_child_ids uuid[] := '{}'::uuid[];
  v_cid uuid;
  v_inv core.setting_invitations;
begin
  if not core.apcare_is_manager() or v_uid is null or v_setting is null then
    raise exception 'Only a Manager, DSL, or Site Owner with two-step sign-in can invite users.'
      using errcode = '42501';
  end if;

  if v_email = '' or position('@' in v_email) < 2 then
    raise exception 'Please enter a valid email address.'
      using errcode = '22023';
  end if;

  if v_name = '' then
    raise exception 'Please enter the invited person''s full name.'
      using errcode = '22023';
  end if;

  if p_role not in ('setting_manager_dsl', 'manager', 'floor_practitioner', 'parent') then
    raise exception 'Invalid role for invitation.'
      using errcode = '22023';
  end if;

  if p_role = 'setting_manager_dsl' and v_caller_role not in ('site_owner', 'setting_manager_dsl') then
    raise exception 'Only the Site Owner or DSL can invite another DSL.'
      using errcode = '42501';
  end if;

  if p_role = 'parent' then
    if p_child_ids is not null and coalesce(array_length(p_child_ids, 1), 0) > 0 then
      select coalesce(array_agg(distinct x), '{}'::uuid[])
      into v_child_ids
      from unnest(p_child_ids) as x
      where x is not null;
    elsif p_child_id is not null then
      v_child_ids := array[p_child_id];
    end if;

    foreach v_cid in array v_child_ids loop
      if not exists (
        select 1 from early_years.children
        where id = v_cid and setting_id = v_setting
      ) then
        raise exception 'Selected child does not belong to this setting.'
          using errcode = '42501';
      end if;
    end loop;
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Manager')
  into v_actor
  from core.profiles
  where id = v_uid;

  insert into core.setting_invitations (
    setting_id, email, full_name, role, child_id, linked_child_ids,
    invite_token, expires_at, status, invited_by_user_id, invited_by_name
  ) values (
    v_setting,
    v_email,
    v_name,
    p_role,
    case when p_role = 'parent' and coalesce(array_length(v_child_ids, 1), 0) > 0 then v_child_ids[1] else null end,
    case when p_role = 'parent' then v_child_ids else '{}'::uuid[] end,
    v_token,
    now() + interval '7 days',
    'pending',
    v_uid,
    v_actor
  )
  returning * into v_inv;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Team',
    format('Invited %s (%s) as %s (expires %s)', v_name, v_email, p_role, to_char(v_inv.expires_at at time zone 'Europe/London', 'DD Mon YYYY HH24:MI')),
    'UK GDPR / Setting Access Control',
    md5(v_setting::text || '|' || v_inv.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_inv;
end;
$$;

grant execute on function core.create_setting_invitation(text, text, text, uuid, uuid[]) to authenticated;
revoke all on function core.create_setting_invitation(text, text, text, uuid, uuid[]) from anon;

-- ----------------------------------------------------------------------------
-- 3B. Soft-revokable Parent-to-Child Links (zero row deletion)
-- ----------------------------------------------------------------------------
alter table early_years.parent_child_links
  add column if not exists revoked_at timestamptz,
  add column if not exists revoked_by uuid;

create or replace function early_years.apcare_parent_can_access_child(p_child_id uuid)
returns boolean
language sql
stable
security definer
set search_path = core, early_years, extensions
as $$
  select exists (
    select 1 from early_years.parent_child_links pcl
    where pcl.child_id = p_child_id
      and pcl.parent_user_id = auth.uid()
      and pcl.revoked_at is null
  );
$$;

create or replace function early_years.list_setting_parent_links()
returns table(child_id uuid, parent_user_id uuid, full_name text, email text)
language sql
stable
security definer
set search_path = core, early_years, extensions
as $$
  select
    pcl.child_id,
    pcl.parent_user_id,
    coalesce(nullif(btrim(p.full_name), ''), nullif(btrim(p.email), ''), 'Parent / Carer') as full_name,
    p.email
  from early_years.parent_child_links pcl
  join core.profiles p on p.id = pcl.parent_user_id
  where (select core.apcare_is_staff())
    and pcl.setting_id = (select core.apcare_setting_id())
    and pcl.revoked_at is null
  order by full_name;
$$;

create or replace function early_years.manage_list_parent_links()
returns table(
  id uuid,
  child_id uuid,
  child_name text,
  parent_user_id uuid,
  parent_name text,
  parent_email text,
  relationship text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = core, early_years, extensions
as $$
  select
    pcl.id,
    pcl.child_id,
    btrim(coalesce(c.first_name, '') || ' ' || coalesce(c.last_name, '')) as child_name,
    pcl.parent_user_id,
    coalesce(nullif(btrim(p.full_name), ''), nullif(btrim(p.email), ''), 'Parent / Carer') as parent_name,
    p.email as parent_email,
    coalesce(nullif(btrim(pcl.relationship), ''), 'Parent / Carer') as relationship,
    pcl.created_at
  from early_years.parent_child_links pcl
  join early_years.children c on c.id = pcl.child_id
  join core.profiles p on p.id = pcl.parent_user_id
  where (select core.apcare_is_manager())
    and pcl.setting_id = (select core.apcare_setting_id())
    and pcl.revoked_at is null
  order by child_name, parent_name;
$$;

grant execute on function early_years.manage_list_parent_links() to authenticated;
revoke all on function early_years.manage_list_parent_links() from anon;

create or replace function early_years.link_parent_to_child(
  p_parent_user_id uuid,
  p_child_id uuid,
  p_relationship text default 'Parent / Carer'
)
returns early_years.parent_child_links
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_parent_name text;
  v_child_name text;
  v_rel text := coalesce(nullif(btrim(p_relationship), ''), 'Parent / Carer');
  v_link early_years.parent_child_links;
begin
  if not core.apcare_is_manager() or v_uid is null or v_setting is null then
    raise exception 'Only a Manager, DSL, or Site Owner with two-step sign-in can link parents to children.'
      using errcode = '42501';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Parent / Carer')
  into v_parent_name
  from core.profiles
  where id = p_parent_user_id
    and setting_id = v_setting
    and role::text = 'parent';

  if not found then
    raise exception 'Selected account is not a Parent / Carer in this nursery.'
      using errcode = '42501';
  end if;

  select btrim(coalesce(first_name, '') || ' ' || coalesce(last_name, ''))
  into v_child_name
  from early_years.children
  where id = p_child_id
    and setting_id = v_setting;

  if not found then
    raise exception 'Selected child does not belong to this nursery.'
      using errcode = '42501';
  end if;

  select * into v_link
  from early_years.parent_child_links
  where setting_id = v_setting
    and parent_user_id = p_parent_user_id
    and child_id = p_child_id
  order by created_at desc
  limit 1;

  if found then
    update early_years.parent_child_links
    set revoked_at = null,
        revoked_by = null,
        relationship = v_rel
    where id = v_link.id
    returning * into v_link;
  else
    insert into early_years.parent_child_links (
      setting_id, parent_user_id, child_id, relationship
    ) values (
      v_setting, p_parent_user_id, p_child_id, v_rel
    )
    returning * into v_link;
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Manager')
  into v_actor
  from core.profiles
  where id = v_uid;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Family Access',
    format('Linked parent %s to child %s (%s)', v_parent_name, v_child_name, v_rel),
    'UK GDPR / Parental Responsibility Verification',
    md5(v_setting::text || '|' || v_link.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_link;
end;
$$;

grant execute on function early_years.link_parent_to_child(uuid, uuid, text) to authenticated;
revoke all on function early_years.link_parent_to_child(uuid, uuid, text) from anon;

create or replace function early_years.unlink_parent_from_child(p_link_id uuid)
returns early_years.parent_child_links
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_parent_name text;
  v_child_name text;
  v_link early_years.parent_child_links;
begin
  if not core.apcare_is_manager() or v_uid is null or v_setting is null then
    raise exception 'Only a Manager, DSL, or Site Owner with two-step sign-in can remove parent links.'
      using errcode = '42501';
  end if;

  update early_years.parent_child_links
  set revoked_at = now(),
      revoked_by = v_uid
  where id = p_link_id
    and setting_id = v_setting
    and revoked_at is null
  returning * into v_link;

  if not found then
    raise exception 'Active parent–child link not found in this nursery.'
      using errcode = '42501';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Parent / Carer')
  into v_parent_name
  from core.profiles where id = v_link.parent_user_id;

  select btrim(coalesce(first_name, '') || ' ' || coalesce(last_name, ''))
  into v_child_name
  from early_years.children where id = v_link.child_id;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Manager')
  into v_actor
  from core.profiles where id = v_uid;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Family Access',
    format('Revoked parent portal link between %s and %s', coalesce(v_parent_name, 'Parent'), coalesce(v_child_name, 'Child')),
    'UK GDPR / Setting Access Control',
    md5(v_setting::text || '|' || v_link.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_link;
end;
$$;

grant execute on function early_years.unlink_parent_from_child(uuid) to authenticated;
revoke all on function early_years.unlink_parent_from_child(uuid) from anon;

-- Self-serve invitation acceptance (email-matched, authenticated user only)
create or replace function core.accept_setting_invitation(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_email text := lower(btrim(coalesce(auth.jwt() ->> 'email', '')));
  v_token text := btrim(coalesce(p_token, ''));
  v_inv core.setting_invitations;
  v_existing_profile core.profiles;
  v_setting_name text;
  v_cid uuid;
  v_linked int := 0;
begin
  if v_uid is null or v_email = '' then
    raise exception 'Please sign in first to accept this invitation.'
      using errcode = '42501';
  end if;

  if v_token = '' then
    raise exception 'Invitation link is missing a valid token.'
      using errcode = '22023';
  end if;

  if exists (select 1 from core.platform_admins where user_id = v_uid) then
    raise exception 'Platform administrator accounts cannot accept nursery invitations.'
      using errcode = '42501';
  end if;

  select * into v_inv
  from core.setting_invitations
  where invite_token = v_token
    and status = 'pending'
    and revoked_at is null
  for update;

  if not found then
    raise exception 'This invitation link is invalid, already used, or has been revoked.'
      using errcode = '22023';
  end if;

  if v_inv.expires_at is not null and v_inv.expires_at < now() then
    raise exception 'This invitation link has expired. Ask your nursery manager for a new invitation.'
      using errcode = '22023';
  end if;

  if lower(btrim(v_inv.email)) <> v_email then
    raise exception 'This invitation was issued for a different email address. Sign in with the invited email address.'
      using errcode = '42501';
  end if;

  select * into v_existing_profile
  from core.profiles
  where id = v_uid;

  if found and v_existing_profile.setting_id is not null and v_existing_profile.setting_id <> v_inv.setting_id then
    raise exception 'This account is already assigned to a different nursery.'
      using errcode = '42501';
  end if;

  if found then
    update core.profiles
    set setting_id = v_inv.setting_id,
        full_name = coalesce(nullif(btrim(v_inv.full_name), ''), full_name),
        email = v_email,
        role = v_inv.role::core.user_role
    where id = v_uid;
  else
    insert into core.profiles (id, setting_id, full_name, email, role)
    values (v_uid, v_inv.setting_id, v_inv.full_name, v_email, v_inv.role::core.user_role);
  end if;

  if v_inv.role = 'parent' then
    for v_cid in
      select distinct cid
      from unnest(
        coalesce(v_inv.linked_child_ids, '{}'::uuid[])
        || case when v_inv.child_id is not null then array[v_inv.child_id] else '{}'::uuid[] end
      ) as cid
      where cid is not null
    loop
      if exists (
        select 1 from early_years.children
        where id = v_cid and setting_id = v_inv.setting_id
      ) then
        if exists (
          select 1 from early_years.parent_child_links
          where setting_id = v_inv.setting_id
            and parent_user_id = v_uid
            and child_id = v_cid
        ) then
          update early_years.parent_child_links
          set revoked_at = null, revoked_by = null
          where setting_id = v_inv.setting_id
            and parent_user_id = v_uid
            and child_id = v_cid;
        else
          insert into early_years.parent_child_links (
            setting_id, parent_user_id, child_id, relationship
          ) values (
            v_inv.setting_id, v_uid, v_cid, 'Parent / Carer'
          );
        end if;
        v_linked := v_linked + 1;
      end if;
    end loop;
  end if;

  update core.setting_invitations
  set status = 'accepted',
      accepted_at = now(),
      accepted_by_user_id = v_uid
  where id = v_inv.id;

  select name into v_setting_name from core.settings where id = v_inv.setting_id;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_inv.setting_id,
    v_inv.full_name,
    'Team',
    format('Accepted nursery invitation for %s (%s) as %s%s',
      v_inv.full_name,
      v_email,
      v_inv.role,
      case when v_linked > 0 then format(' — linked to %s child(ren)', v_linked) else '' end),
    'UK GDPR / Setting Access Control',
    md5(v_inv.setting_id::text || '|' || v_inv.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return jsonb_build_object(
    'ok', true,
    'setting_id', v_inv.setting_id,
    'setting_name', coalesce(v_setting_name, 'Nursery'),
    'role', v_inv.role,
    'full_name', v_inv.full_name,
    'linked_children', v_linked
  );
end;
$$;

grant execute on function core.accept_setting_invitation(text) to authenticated;
revoke all on function core.accept_setting_invitation(text) from anon;

-- ----------------------------------------------------------------------------
-- 4. Brief Q9: Time-Limited, Nursery-Approved Read-Only Support Access
--    (Safeguarding concerns, follow-ups, PINs & private messages strictly excluded)
-- ----------------------------------------------------------------------------
create table if not exists core.support_access_grants (
  id uuid primary key default gen_random_uuid(),
  setting_id uuid not null references core.settings(id),
  granted_by uuid not null,
  granted_by_name text not null,
  reason text not null,
  scope text not null default 'read_only_no_safeguarding'
    check (scope = 'read_only_no_safeguarding'),
  granted_at timestamptz not null default now(),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  revoked_by uuid,
  revoked_by_name text,
  created_at timestamptz not null default now()
);

create index if not exists support_access_grants_setting_active_idx
  on core.support_access_grants (setting_id, expires_at desc)
  where revoked_at is null;

alter table core.support_access_grants enable row level security;

drop policy if exists apcare_limit on core.support_access_grants;
create policy apcare_limit on core.support_access_grants
  as restrictive
  for all
  to authenticated
  using (
    setting_id = (select core.apcare_setting_id())
    and (select core.apcare_is_dsl())
  )
  with check (
    setting_id = (select core.apcare_setting_id())
    and (select core.apcare_is_dsl())
  );

drop policy if exists support_access_grants_select on core.support_access_grants;
create policy support_access_grants_select on core.support_access_grants
  for select
  to authenticated
  using (
    setting_id = (select core.apcare_setting_id())
    and (select core.apcare_is_dsl())
  );

revoke all on core.support_access_grants from anon, authenticated;
grant select on core.support_access_grants to authenticated;

drop trigger if exists prevent_delete_support_access_grants on core.support_access_grants;
create trigger prevent_delete_support_access_grants
  before delete on core.support_access_grants
  for each row execute function core.apcare_prevent_delete();

create or replace function core.list_support_access_grants()
returns setof core.support_access_grants
language sql
stable
security definer
set search_path = core, early_years, extensions
as $$
  select *
  from core.support_access_grants
  where (select core.apcare_is_dsl())
    and setting_id = (select core.apcare_setting_id())
  order by granted_at desc
  limit 20;
$$;

grant execute on function core.list_support_access_grants() to authenticated;
revoke all on function core.list_support_access_grants() from anon;

create or replace function core.grant_support_access(
  p_reason text,
  p_duration_hours integer default 4
)
returns core.support_access_grants
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_reason text := btrim(coalesce(p_reason, ''));
  v_hours integer := greatest(1, least(24, coalesce(p_duration_hours, 4)));
  v_grant core.support_access_grants;
begin
  if not core.apcare_is_dsl() or v_uid is null or v_setting is null then
    raise exception 'Only the Site Owner or Designated Safeguarding Lead (with two-step sign-in) can grant temporary support access.'
      using errcode = '42501';
  end if;

  if length(v_reason) < 5 then
    raise exception 'Please enter a short reason for granting support access (at least 5 characters).'
      using errcode = '22023';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Site Owner')
  into v_actor
  from core.profiles where id = v_uid;

  -- Close any prior active grant for this setting before issuing a fresh one
  update core.support_access_grants
  set revoked_at = now(),
      revoked_by = v_uid,
      revoked_by_name = v_actor
  where setting_id = v_setting
    and revoked_at is null
    and expires_at > now();

  insert into core.support_access_grants (
    setting_id, granted_by, granted_by_name, reason, scope, expires_at
  ) values (
    v_setting, v_uid, v_actor, v_reason, 'read_only_no_safeguarding', now() + make_interval(hours => v_hours)
  )
  returning * into v_grant;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Support Access',
    format('Granted temporary read-only AP Care Support Access for %s hour(s) (expires %s; safeguarding excluded). Reason: %s',
      v_hours,
      to_char(v_grant.expires_at at time zone 'Europe/London', 'DD Mon YYYY HH24:MI'),
      v_reason),
    'UK GDPR / Customer-Authorised Technical Support',
    md5(v_setting::text || '|' || v_grant.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_grant;
end;
$$;

grant execute on function core.grant_support_access(text, integer) to authenticated;
revoke all on function core.grant_support_access(text, integer) from anon;

create or replace function core.revoke_support_access(p_grant_id uuid)
returns core.support_access_grants
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_uid uuid := auth.uid();
  v_setting uuid := core.apcare_setting_id();
  v_actor text;
  v_grant core.support_access_grants;
begin
  if not core.apcare_is_dsl() or v_uid is null or v_setting is null then
    raise exception 'Only the Site Owner or Designated Safeguarding Lead can revoke support access.'
      using errcode = '42501';
  end if;

  select coalesce(nullif(btrim(full_name), ''), nullif(btrim(email), ''), 'Site Owner')
  into v_actor
  from core.profiles where id = v_uid;

  update core.support_access_grants
  set revoked_at = now(),
      revoked_by = v_uid,
      revoked_by_name = v_actor
  where id = p_grant_id
    and setting_id = v_setting
    and revoked_at is null
  returning * into v_grant;

  if not found then
    raise exception 'Active support access grant not found.'
      using errcode = '22023';
  end if;

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    v_setting,
    v_actor,
    'Support Access',
    format('Revoked temporary AP Care Support Access (grant %s)', v_grant.id),
    'UK GDPR / Customer-Authorised Technical Support',
    md5(v_setting::text || '|' || v_grant.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return v_grant;
end;
$$;

grant execute on function core.revoke_support_access(uuid) to authenticated;
revoke all on function core.revoke_support_access(uuid) from anon;

-- Platform Admin: list nurseries that currently have an active, unexpired support grant
create or replace function core.platform_active_support_grants()
returns table(
  grant_id uuid,
  setting_id uuid,
  nursery_name text,
  granted_by_name text,
  reason text,
  granted_at timestamptz,
  expires_at timestamptz
)
language plpgsql
stable
security definer
set search_path = core, early_years, extensions
as $$
begin
  perform core.platform_check();
  return query
    select
      g.id as grant_id,
      g.setting_id,
      s.name::text as nursery_name,
      g.granted_by_name::text,
      g.reason::text,
      g.granted_at,
      g.expires_at
    from core.support_access_grants g
    join core.settings s on s.id = g.setting_id
    where g.revoked_at is null
      and g.expires_at > now()
    order by g.expires_at asc;
end;
$$;

grant execute on function core.platform_active_support_grants() to authenticated;
revoke all on function core.platform_active_support_grants() from anon;

-- Platform Admin: read-only operational diagnostics snapshot (ONLY with active grant; ZERO safeguarding/child names/PINs)
create or replace function early_years.platform_support_snapshot(p_setting_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = core, early_years, extensions
as $$
declare
  v_admin_email text;
  v_grant core.support_access_grants;
  v_setting core.settings;
  v_rooms jsonb;
  v_counts jsonb;
begin
  v_admin_email := core.platform_check();

  select * into v_grant
  from core.support_access_grants
  where setting_id = p_setting_id
    and revoked_at is null
    and expires_at > now()
  order by granted_at desc
  limit 1;

  if not found then
    raise exception 'This nursery has not granted active temporary support access.'
      using errcode = '42501';
  end if;

  select * into v_setting
  from core.settings
  where id = p_setting_id;

  if not found then
    raise exception 'Nursery not found.'
      using errcode = '22023';
  end if;

  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id', r.id,
      'name', r.name,
      'age_band', r.age_band,
      'target_ratio', r.target_ratio,
      'children_signed_in', (
        select count(*) from early_years.child_attendance ca
        where ca.setting_id = p_setting_id
          and ca.room_id = r.id
          and ca.signed_out_at is null
      ),
      'staff_signed_in', (
        select count(*) from core.staff_attendance sa
        where sa.setting_id = p_setting_id
          and sa.room_id = r.id
          and sa.signed_out_at is null
      )
    ) order by r.name
  ), '[]'::jsonb)
  into v_rooms
  from core.rooms r
  where r.setting_id = p_setting_id;

  v_counts := jsonb_build_object(
    'active_children', (select count(*) from early_years.children c where c.setting_id = p_setting_id and not coalesce(c.archived, false)),
    'archived_children', (select count(*) from early_years.children c where c.setting_id = p_setting_id and coalesce(c.archived, false)),
    'active_staff_scr', (select count(*) from core.scr_entries s where s.setting_id = p_setting_id and not coalesce(s.archived, false)),
    'valid_pfa_staff', (select count(*) from core.scr_entries s where s.setting_id = p_setting_id and not coalesce(s.archived, false) and s.pfa_expiry_date is not null and s.pfa_expiry_date >= current_date),
    'signed_in_children', (select count(*) from early_years.child_attendance ca where ca.setting_id = p_setting_id and ca.signed_out_at is null),
    'signed_in_staff', (select count(*) from core.staff_attendance sa where sa.setting_id = p_setting_id and sa.signed_out_at is null),
    'pending_invitations', (select count(*) from core.setting_invitations si where si.setting_id = p_setting_id and si.status = 'pending' and si.revoked_at is null),
    'open_outings', (select count(*) from early_years.outing_records o where o.setting_id = p_setting_id and o.status = 'Out'),
    'active_sleeps', (select count(*) from early_years.sleep_logs sl where sl.setting_id = p_setting_id and sl.is_active = true),
    'pending_ofsted_accidents', (select count(*) from early_years.accident_reports ar where ar.setting_id = p_setting_id and coalesce(ar.ofsted_notifiable, false) = true and ar.ofsted_notified_at is null),
    'parent_accounts', (select count(*) from core.profiles p where p.setting_id = p_setting_id and p.role::text = 'parent'),
    'active_parent_links', (select count(*) from early_years.parent_child_links pcl where pcl.setting_id = p_setting_id and pcl.revoked_at is null)
  );

  -- Record read-only support view in BOTH platform_log AND the nursery's own audit_logs
  insert into core.platform_log (admin_email, action, setting_id)
  values (
    v_admin_email,
    format('Viewed read-only support diagnostics for %s (grant %s, safeguarding excluded)', v_setting.name, v_grant.id),
    p_setting_id
  );

  insert into core.audit_logs (setting_id, actor_name, category, action_description, legal_basis, integrity_hash)
  values (
    p_setting_id,
    format('AP Care Support (%s)', v_admin_email),
    'Support Access',
    format('Viewed read-only operational diagnostics under support grant %s (safeguarding and child names excluded)', v_grant.id),
    'UK GDPR / Customer-Authorised Technical Support',
    md5(p_setting_id::text || '|' || v_grant.id::text || '|' || now()::text || '|' || gen_random_uuid()::text)
  );

  return jsonb_build_object(
    'grant', jsonb_build_object(
      'id', v_grant.id,
      'reason', v_grant.reason,
      'granted_by_name', v_grant.granted_by_name,
      'granted_at', v_grant.granted_at,
      'expires_at', v_grant.expires_at,
      'scope', v_grant.scope
    ),
    'setting', jsonb_build_object(
      'id', v_setting.id,
      'name', v_setting.name,
      'regulator_urn', v_setting.regulator_urn,
      'dsl_name', v_setting.dsl_name,
      'sleep_check_interval_minutes', v_setting.sleep_check_interval_minutes,
      'screen_use_policy_acknowledged', v_setting.screen_use_policy_acknowledged
    ),
    'rooms', v_rooms,
    'counts', v_counts,
    'safeguarding_excluded', true
  );
end;
$$;

grant execute on function early_years.platform_support_snapshot(uuid) to authenticated;
revoke all on function early_years.platform_support_snapshot(uuid) from anon;

commit;

notify pgrst, 'reload schema';
