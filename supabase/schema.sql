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
create or replace function public.is_moderator() returns boolean language sql stable security definer set search_path = public as $$ select exists (select 1 from public.profiles where id = auth.uid() and role in ('moderateur', 'administrateur')); $$;
revoke all on function public.is_moderator() from public; grant execute on function public.is_moderator() to authenticated;
do $$ begin create policy "Les administrateurs voient les candidatures" on public.professional_applications for select using (public.is_admin()); exception when duplicate_object then null; end $$;
do $$ begin create policy "Les administrateurs traitent les candidatures" on public.professional_applications for update using (public.is_admin()) with check (public.is_admin()); exception when duplicate_object then null; end $$;
do $$ begin create policy "Les administrateurs voient les réservations" on public.reservation_requests for select using (public.is_admin()); exception when duplicate_object then null; end $$;
do $$ begin create policy "Les administrateurs traitent les réservations" on public.reservation_requests for update using (public.is_admin()) with check (public.is_admin()); exception when duplicate_object then null; end $$;
-- Les modérateurs n'obtiennent aucun accès direct à la table : une fonction
-- dédiée ne retourne que les colonnes de suivi, jamais l'e-mail ni le téléphone.
drop policy if exists "Les modérateurs voient les candidatures" on public.professional_applications;
create or replace function public.candidatures_moderation()
returns table (
  id uuid,
  metier text,
  nom text,
  ville text,
  experience text,
  statut public.application_status,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select a.id, a.metier, a.nom, a.ville, a.experience, a.statut, a.created_at
  from public.professional_applications a
  where public.is_moderator()
  order by a.created_at desc;
$$;
revoke all on function public.candidatures_moderation() from public, anon, authenticated;
grant execute on function public.candidatures_moderation() to authenticated, service_role;
-- update public.profiles set role = 'administrateur' where id = '<UUID_UTILISATEUR>';

-- Sécurité — un utilisateur connecté ne peut pas s'attribuer un rôle supérieur.
create or replace function public.proteger_role_profil()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    if new.role <> 'voyageur' and auth.uid() is not null and not public.is_admin() then
      raise exception 'Attribution de rôle non autorisée';
    end if;
    return new;
  end if;

  if new.id is distinct from old.id then
    raise exception 'Identifiant de profil immuable';
  end if;

  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Modification de rôle non autorisée';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_proteger_role on public.profiles;
create trigger profiles_proteger_role
before insert or update on public.profiles
for each row execute procedure public.proteger_role_profil();

-- Défense en profondeur : seules les colonnes de profil éditables restent
-- modifiables par les utilisateurs connectés. Le rôle est réservé aux
-- administrateurs, au SQL Editor ou au service_role.
revoke update on public.profiles from anon, authenticated;
grant update (prenom, nom, telephone, avatar_url, updated_at) on public.profiles to authenticated;

-- Privilèges nécessaires à l'API PostgREST. Sans eux, une session valide est
-- refusée avant même l'évaluation des politiques RLS. Les politiques restent
-- la barrière de sécurité : ces droits n'ouvrent aucune ligne supplémentaire.
grant select, insert on public.profiles to authenticated;
grant select, insert, update on public.reservation_requests to authenticated;
grant select, insert, update on public.professional_applications to authenticated;
grant all on public.profiles, public.reservation_requests, public.professional_applications to service_role;

-- Un compte dont la candidature professionnelle est acceptée passe du rôle
-- « voyageur » au rôle « professionnel ». La fonction s'exécute en security
-- definer pour pouvoir mettre à jour une colonne protégée, mais elle ne
-- promeut que les profils encore « voyageur ».
create or replace function public.promouvoir_professionnel()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.statut = 'acceptee' and old.statut is distinct from 'acceptee' then
    update public.profiles
    set role = 'professionnel'
    where id = new.user_id and role = 'voyageur';
  end if;
  return new;
end;
$$;

drop trigger if exists professional_applications_promouvoir on public.professional_applications;
create trigger professional_applications_promouvoir
after update of statut on public.professional_applications
for each row execute procedure public.promouvoir_professionnel();

-- Rattrapage idempotent pour les candidatures déjà acceptées.
update public.profiles p
set role = 'professionnel'
where p.role = 'voyageur'
  and exists (
    select 1 from public.professional_applications a
    where a.user_id = p.id and a.statut = 'acceptee'
  );

-- Communauté — publications persistées et médias (Supabase Storage)
create table if not exists public.community_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  auteur text not null,
  role text not null default 'Voyageur · Casamance',
  initiales text not null default 'VS',
  texte text not null default '',
  lieu text not null default 'Casamance',
  visibilite text not null default 'Public',
  images text[] not null default '{}',
  video_url text,
  created_at timestamptz not null default timezone('utc', now()),
  constraint community_posts_contenu check (
    length(btrim(texte)) > 0 or cardinality(images) > 0 or video_url is not null
  )
);
create index if not exists community_posts_created_idx on public.community_posts (created_at desc);
alter table public.community_posts enable row level security;
drop policy if exists "Les publications sont publiques" on public.community_posts;
create policy "Les publications sont publiques" on public.community_posts
  for select using (true);
drop policy if exists "Un utilisateur publie en son nom" on public.community_posts;
create policy "Un utilisateur publie en son nom" on public.community_posts
  for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Un auteur supprime sa publication" on public.community_posts;
create policy "Un auteur supprime sa publication" on public.community_posts
  for delete to authenticated using (auth.uid() = user_id);
grant select on public.community_posts to anon, authenticated;
grant insert, delete on public.community_posts to authenticated;
grant all on public.community_posts to service_role;

-- Bucket public pour les photos et vidéos de la communauté.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'communaute',
  'communaute',
  true,
  52428800,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'video/mp4', 'video/webm', 'video/quicktime',
    'audio/mpeg', 'audio/mp4', 'audio/webm', 'audio/ogg'
  ]
)
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Medias de la communaute lisibles" on storage.objects;
create policy "Medias de la communaute lisibles" on storage.objects
  for select using (bucket_id = 'communaute');
drop policy if exists "Un membre televerse ses medias" on storage.objects;
create policy "Un membre televerse ses medias" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'communaute' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Un auteur supprime ses medias" on storage.objects;
create policy "Un auteur supprime ses medias" on storage.objects
  for delete to authenticated
  using (bucket_id = 'communaute' and (storage.foldername(name))[1] = auth.uid()::text);

-- KasaConnect — justificatifs privés des candidatures professionnelles
create table if not exists public.professional_application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.professional_applications(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  file_name text not null,
  file_size bigint not null check (file_size > 0 and file_size <= 10485760),
  mime_type text not null check (mime_type in ('application/pdf', 'image/jpeg', 'image/png')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists professional_application_documents_application_idx
  on public.professional_application_documents (application_id, created_at);
create index if not exists professional_application_documents_user_idx
  on public.professional_application_documents (user_id, created_at);

alter table public.professional_application_documents enable row level security;

drop policy if exists "Un candidat voit ses justificatifs" on public.professional_application_documents;
create policy "Un candidat voit ses justificatifs"
  on public.professional_application_documents for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Un candidat ajoute ses justificatifs" on public.professional_application_documents;
create policy "Un candidat ajoute ses justificatifs"
  on public.professional_application_documents for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.professional_applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Un candidat supprime ses justificatifs" on public.professional_application_documents;
create policy "Un candidat supprime ses justificatifs"
  on public.professional_application_documents for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Un candidat supprime une candidature incomplete" on public.professional_applications;
create policy "Un candidat supprime une candidature incomplete"
  on public.professional_applications for delete to authenticated
  using (user_id = auth.uid() and statut = 'en_attente');

grant delete on public.professional_applications to authenticated;
grant select, insert, delete on public.professional_application_documents to authenticated;
grant all on public.professional_application_documents to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'professional-justificatifs',
  'professional-justificatifs',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Les candidats lisent leurs justificatifs" on storage.objects;
create policy "Les candidats lisent leurs justificatifs"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'professional-justificatifs'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

drop policy if exists "Les candidats televersent leurs justificatifs" on storage.objects;
create policy "Les candidats televersent leurs justificatifs"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'professional-justificatifs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Les candidats suppriment leurs justificatifs" on storage.objects;
create policy "Les candidats suppriment leurs justificatifs"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'professional-justificatifs'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );
