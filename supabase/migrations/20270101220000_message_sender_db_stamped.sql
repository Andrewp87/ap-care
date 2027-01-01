-- AP Care: Stamp message sender_id, sender_name, sender_role, and created_at
-- in the database on INSERT so no browser or user can spoof another person's name or role.

begin;

create or replace function public.apcare_stamp_message_sender()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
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
    from public.profiles p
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
$$;

drop trigger if exists apcare_stamp_message_sender on public.messages;
create trigger apcare_stamp_message_sender
  before insert on public.messages
  for each row execute function public.apcare_stamp_message_sender();

notify pgrst, 'reload schema';

commit;
