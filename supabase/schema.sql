-- CasaTour — schéma initial Supabase
-- À exécuter dans Supabase SQL Editor ou via une migration.

create type public.user_role as enum ('voyageur', 'professionnel', 'moderateur', 'administrateur');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'voyageur',
  prenom text,
  nom text,
  telephone text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, prenom, nom, telephone)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'prenom', ''),
    nullif(new.raw_user_meta_data ->> 'nom', ''),
    coalesce(nullif(new.phone, ''), nullif(new.raw_user_meta_data ->> 'telephone', ''))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Les profils sont lisibles par leur propriétaire"
on public.profiles for select
using (auth.uid() = id);

create policy "Chaque utilisateur peut créer son profil"
on public.profiles for insert
with check (auth.uid() = id);

create policy "Chaque utilisateur peut modifier son profil"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'administrateur'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Après création du premier compte, promouvoir explicitement un administrateur :
-- update public.profiles set role = 'administrateur' where id = '<UUID_UTILISATEUR>';
