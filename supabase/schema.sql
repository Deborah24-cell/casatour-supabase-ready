-- CasaTour — schéma initial Supabase
do $$ begin create type public.user_role as enum ('voyageur', 'professionnel', 'moderateur', 'administrateur'); exception when duplicate_object then null; end $$;
do $$ begin create type public.reservation_status as enum ('en_attente', 'acceptee', 'refusee', 'annulee', 'payee'); exception when duplicate_object then null; end $$;
do $$ begin create type public.application_status as enum ('en_attente', 'acceptee', 'refusee', 'complement'); exception when duplicate_object then null; end $$;
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'voyageur', prenom text, nom text, telephone text, avatar_url text,
  created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now())
);
create table if not exists public.reservation_requests (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  offre_slug text not null, offre_nom text not null, prix_unitaire integer not null check (prix_unitaire >= 0), unite text not null,
  date_arrivee date not null, date_depart date not null, personnes integer not null check (personnes between 1 and 50), message text,
  statut public.reservation_status not null default 'en_attente', created_at timestamptz not null default timezone('utc', now()),
  constraint reservation_dates_valides check (date_depart >= date_arrivee)
);
create table if not exists public.professional_applications (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  metier text not null, nom text not null, ville text not null, email text not null, telephone text, experience text not null,
  statut public.application_status not null default 'en_attente', created_at timestamptz not null default timezone('utc', now()), updated_at timestamptz not null default timezone('utc', now())
);
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into public.profiles (id, prenom, nom, telephone) values (new.id, nullif(new.raw_user_meta_data ->> 'prenom', ''), nullif(new.raw_user_meta_data ->> 'nom', ''), coalesce(nullif(new.phone, ''), nullif(new.raw_user_meta_data ->> 'telephone', ''))) on conflict (id) do nothing; return new; end;
$$;
do $$ begin create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user(); exception when duplicate_object then null; end $$;
create or replace function public.set_updated_at() returns trigger language plpgsql as $$ begin new.updated_at = timezone('utc', now()); return new; end; $$;
do $$ begin create trigger profiles_set_updated_at before update on public.profiles for each row execute procedure public.set_updated_at(); exception when duplicate_object then null; end $$;
do $$ begin create trigger professional_applications_set_updated_at before update on public.professional_applications for each row execute procedure public.set_updated_at(); exception when duplicate_object then null; end $$;
alter table public.profiles enable row level security;
alter table public.reservation_requests enable row level security;
alter table public.professional_applications enable row level security;
do $$ begin create policy "Les profils sont lisibles par leur propriétaire" on public.profiles for select using (auth.uid() = id); exception when duplicate_object then null; end $$;
do $$ begin create policy "Chaque utilisateur peut créer son profil" on public.profiles for insert with check (auth.uid() = id); exception when duplicate_object then null; end $$;
do $$ begin create policy "Chaque utilisateur peut modifier son profil" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id); exception when duplicate_object then null; end $$;
do $$ begin create policy "Un voyageur voit ses réservations" on public.reservation_requests for select using (auth.uid() = user_id); exception when duplicate_object then null; end $$;
do $$ begin create policy "Un utilisateur crée ses réservations" on public.reservation_requests for insert with check (auth.uid() = user_id); exception when duplicate_object then null; end $$;
do $$ begin create policy "Un candidat voit ses demandes" on public.professional_applications for select using (auth.uid() = user_id); exception when duplicate_object then null; end $$;
do $$ begin create policy "Un utilisateur dépose sa candidature" on public.professional_applications for insert with check (auth.uid() = user_id); exception when duplicate_object then null; end $$;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'administrateur'); $$;
revoke all on function public.is_admin() from public; grant execute on function public.is_admin() to authenticated;
do $$ begin create policy "Les administrateurs voient les candidatures" on public.professional_applications for select using (public.is_admin()); exception when duplicate_object then null; end $$;
do $$ begin create policy "Les administrateurs traitent les candidatures" on public.professional_applications for update using (public.is_admin()) with check (public.is_admin()); exception when duplicate_object then null; end $$;
do $$ begin create policy "Les administrateurs voient les réservations" on public.reservation_requests for select using (public.is_admin()); exception when duplicate_object then null; end $$;
do $$ begin create policy "Les administrateurs traitent les réservations" on public.reservation_requests for update using (public.is_admin()) with check (public.is_admin()); exception when duplicate_object then null; end $$;
-- update public.profiles set role = 'administrateur' where id = '<UUID_UTILISATEUR>';
