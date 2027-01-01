-- AP Care Part 3.4: Structured per-allergy entries with staff-chosen severity
-- (mild, moderate, severe), symptoms, action plan, medicine, and review date.

begin;

alter table public.children
  add column if not exists allergies_structured jsonb not null default '[]'::jsonb;

create or replace function public.apcare_guard_children_allergies()
returns trigger
language plpgsql
set search_path to 'public'
as $$
declare
  v_elem jsonb;
  v_sev text;
  v_allergen text;
begin
  if current_user in ('anon', 'authenticated') then
    if new.allergies_structured is null then
      new.allergies_structured := '[]'::jsonb;
    end if;
    if jsonb_typeof(new.allergies_structured) <> 'array' then
      raise exception 'Allergies must be saved as a list of entries.';
    end if;
    for v_elem in select * from jsonb_array_elements(new.allergies_structured) loop
      v_allergen := btrim(coalesce(v_elem ->> 'allergen', ''));
      v_sev := lower(btrim(coalesce(v_elem ->> 'severity', '')));
      if v_allergen = '' then
        raise exception 'Each allergy entry requires an allergen name.';
      end if;
      if v_sev not in ('mild', 'moderate', 'severe') then
        raise exception 'Each allergy entry requires staff to choose Mild, Moderate or Severe severity.';
      end if;
    end loop;
  end if;
  return new;
end;
$$;

drop trigger if exists apcare_guard_children_allergies on public.children;
create trigger apcare_guard_children_allergies
  before insert or update on public.children
  for each row execute function public.apcare_guard_children_allergies();

notify pgrst, 'reload schema';

commit;
