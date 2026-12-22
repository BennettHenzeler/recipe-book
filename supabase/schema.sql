-- Recipe book: Supabase database setup.
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste all of this -> Run.
-- It is safe to keep in the public repository: it holds no emails or keys.
--
-- Who can see what: a household is a list of email addresses (table members).
-- Someone signed in with one of those emails can read and change that household's
-- saved recipes, meal plan, shopping list, notes and photos, and nothing else.

-- Households and their members ------------------------------------------------
create table public.households (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table public.members (
  household_id uuid not null references public.households on delete cascade,
  email text not null check (email = lower(email)),
  added_at timestamptz not null default now(),
  primary key (household_id, email)
);

-- The households the signed-in person belongs to, matched on their verified email.
-- security definer so the policies below can use it without looping through members' own policy.
create function public.my_households() returns setof uuid
language sql stable security definer set search_path = ''
as $$
  select household_id from public.members where email = lower(auth.jwt() ->> 'email')
$$;
revoke execute on function public.my_households() from public, anon;
grant execute on function public.my_households() to authenticated;

alter table public.households enable row level security;
alter table public.members enable row level security;
create policy "see own households" on public.households for select to authenticated
  using (id in (select public.my_households()));
create policy "see own membership" on public.members for select to authenticated
  using (email = lower(auth.jwt() ->> 'email'));
revoke all on public.households, public.members from anon;
grant select on public.households, public.members to authenticated;
-- Members are added by the owner in the SQL Editor, not from the app.

-- Keeps updated_at and updated_by current on every change.
create function public.touch() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

-- The four collections the app uses: favs, plan, shop, notes ------------------
-- Each row is one document: id is the recipe id, day or list item id; data is the app's object.
do $$
declare t text;
begin
  foreach t in array array['favs', 'plan', 'shop', 'notes'] loop
    execute format($f$
      create table public.%1$I (
        household_id uuid not null references public.households on delete cascade,
        id text not null,
        data jsonb not null default '{}',
        updated_at timestamptz not null default now(),
        updated_by uuid default auth.uid(),
        primary key (household_id, id)
      );
      alter table public.%1$I enable row level security;
      create policy "household members" on public.%1$I for all to authenticated
        using (household_id in (select public.my_households()))
        with check (household_id in (select public.my_households()));
      revoke all on public.%1$I from anon;
      grant select, insert, update, delete on public.%1$I to authenticated;
      create trigger touch before insert or update on public.%1$I
        for each row execute function public.touch();
      alter publication supabase_realtime add table public.%1$I;
    $f$, t);
  end loop;
end $$;

-- Photos: a private bucket, one folder per household ---------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 5242880, array['image/jpeg'])
on conflict (id) do nothing;

create policy "household photos: read" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] in (select h::text from public.my_households() h));
create policy "household photos: add" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] in (select h::text from public.my_households() h));
create policy "household photos: delete" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] in (select h::text from public.my_households() h));
