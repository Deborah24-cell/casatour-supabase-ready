-- =====================================================================
-- CasaTour — 0002 : interconnexion des espaces
-- À exécuter dans Supabase → SQL Editor → Run.
-- Idempotent : peut être relancé sans erreur.
-- =====================================================================

-- 1. Métier réel du professionnel (guide / hébergement / artisan)
alter table public.profiles add column if not exists metier text;
do $$ begin
  alter table public.profiles add constraint profiles_metier_valide
    check (metier is null or metier in ('guide', 'hebergement', 'artisan'));
exception when duplicate_object then null; end $$;

-- 2. Fiche prestataire : le lien entre un compte professionnel et son activité
create table if not exists public.prestataires (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  slug text not null unique,
  nom text not null,
  metier text not null check (metier in ('guide', 'hebergement', 'artisan')),
  ville text,
  description text,
  statut text not null default 'actif' check (statut in ('actif', 'suspendu')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists prestataires_slug_idx on public.prestataires (slug);
create index if not exists prestataires_metier_idx on public.prestataires (metier, statut);

drop trigger if exists prestataires_set_updated_at on public.prestataires;
create trigger prestataires_set_updated_at before update on public.prestataires
for each row execute procedure public.set_updated_at();

alter table public.prestataires enable row level security;
drop policy if exists "Les prestataires sont publics" on public.prestataires;
create policy "Les prestataires sont publics" on public.prestataires
  for select using (true);
drop policy if exists "Un professionnel cree sa fiche" on public.prestataires;
create policy "Un professionnel cree sa fiche" on public.prestataires
  for insert to authenticated with check (profile_id = auth.uid());
drop policy if exists "Un professionnel modifie sa fiche" on public.prestataires;
create policy "Un professionnel modifie sa fiche" on public.prestataires
  for update to authenticated using (profile_id = auth.uid()) with check (profile_id = auth.uid());
drop policy if exists "Les administrateurs gerent les prestataires" on public.prestataires;
create policy "Les administrateurs gerent les prestataires" on public.prestataires
  for all using (public.is_admin()) with check (public.is_admin());

grant select on public.prestataires to anon, authenticated;
grant insert, update on public.prestataires to authenticated;
grant all on public.prestataires to service_role;

-- 3. Une demande de réservation sait désormais à qui elle s'adresse
alter table public.reservation_requests
  add column if not exists prestataire_id uuid references public.prestataires(id) on delete set null;
alter table public.reservation_requests
  add column if not exists reponse_prestataire text;
alter table public.reservation_requests
  add column if not exists traite_le timestamptz;

create index if not exists reservation_requests_prestataire_idx
  on public.reservation_requests (prestataire_id, created_at desc);

-- 4. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null default 'info',
  titre text not null,
  contenu text,
  lien text,
  lu boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists notifications_user_idx
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;
drop policy if exists "Chacun lit ses notifications" on public.notifications;
create policy "Chacun lit ses notifications" on public.notifications
  for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Chacun marque ses notifications" on public.notifications;
create policy "Chacun marque ses notifications" on public.notifications
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Les notifications sont créées uniquement par les fonctions ci-dessous.
grant select, update on public.notifications to authenticated;
grant all on public.notifications to service_role;

-- 5. Utilitaires : fiche du prestataire connecté
create or replace function public.prestataire_actif()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.id
  from public.prestataires p
  where p.profile_id = auth.uid() and p.statut = 'actif'
  limit 1;
$$;
revoke all on function public.prestataire_actif() from public, anon;
grant execute on function public.prestataire_actif() to authenticated, service_role;

-- 6. Demandes reçues par le prestataire (avec l'identité du client,
--    sans ouvrir la table profiles à tout le monde)
create or replace function public.demandes_prestataire()
returns table (
  id uuid,
  offre_nom text,
  prix_unitaire integer,
  unite text,
  date_arrivee date,
  date_depart date,
  personnes integer,
  message text,
  statut public.reservation_status,
  reponse_prestataire text,
  created_at timestamptz,
  client_nom text,
  client_email text,
  client_telephone text
)
language sql
stable
security definer
set search_path = public
as $$
  select
    r.id, r.offre_nom, r.prix_unitaire, r.unite, r.date_arrivee, r.date_depart,
    r.personnes, r.message, r.statut, r.reponse_prestataire, r.created_at,
    nullif(btrim(concat_ws(' ', pr.prenom, pr.nom)), '') as client_nom,
    u.email::text as client_email,
    pr.telephone as client_telephone
  from public.reservation_requests r
  left join public.profiles pr on pr.id = r.user_id
  left join auth.users u on u.id = r.user_id
  where r.prestataire_id = public.prestataire_actif()
     or public.is_admin()
  order by r.created_at desc;
$$;
revoke all on function public.demandes_prestataire() from public, anon;
grant execute on function public.demandes_prestataire() to authenticated, service_role;

-- 7. Décision du prestataire : accepter / refuser (jamais « payée »)
create or replace function public.decider_demande(
  p_id uuid,
  p_statut public.reservation_status,
  p_reponse text default null
)
returns public.reservation_status
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prestataire uuid := public.prestataire_actif();
  v_user uuid;
begin
  if v_prestataire is null and not public.is_admin() then
    raise exception 'Aucune fiche prestataire active pour ce compte';
  end if;

  if p_statut not in ('acceptee', 'refusee', 'annulee') then
    raise exception 'Statut non autorisé pour cette action';
  end if;

  select r.user_id into v_user
  from public.reservation_requests r
  where r.id = p_id
    and (r.prestataire_id = v_prestataire or public.is_admin());

  if v_user is null then
    raise exception 'Demande introuvable ou non rattachée à votre fiche';
  end if;

  update public.reservation_requests r
  set statut = p_statut,
      reponse_prestataire = coalesce(nullif(btrim(p_reponse), ''), r.reponse_prestataire),
      traite_le = timezone('utc', now())
  where r.id = p_id;

  return p_statut;
end;
$$;
revoke all on function public.decider_demande(uuid, public.reservation_status, text) from public, anon;
grant execute on function public.decider_demande(uuid, public.reservation_status, text) to authenticated, service_role;

-- 8. Notifications automatiques
create or replace function public.notifier_nouvelle_demande()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profil uuid;
begin
  if new.prestataire_id is null then
    return new;
  end if;
  select p.profile_id into v_profil from public.prestataires p where p.id = new.prestataire_id;
  if v_profil is null then
    return new;
  end if;
  insert into public.notifications (user_id, type, titre, contenu, lien)
  values (
    v_profil,
    'demande',
    'Nouvelle demande de réservation',
    new.offre_nom || ' · ' || new.personnes || ' voyageur(s)',
    '/espace/professionnel#demandes'
  );
  return new;
end;
$$;

drop trigger if exists reservation_requests_notifier_nouvelle on public.reservation_requests;
create trigger reservation_requests_notifier_nouvelle
after insert on public.reservation_requests
for each row execute procedure public.notifier_nouvelle_demande();

create or replace function public.notifier_reponse_demande()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_titre text;
  v_contenu text;
begin
  if new.statut is not distinct from old.statut then
    return new;
  end if;

  v_titre := case new.statut
    when 'acceptee' then 'Demande acceptée'
    when 'refusee' then 'Demande refusée'
    when 'annulee' then 'Demande annulée'
    when 'payee' then 'Paiement enregistré'
    else 'Demande mise à jour'
  end;

  v_contenu := new.offre_nom;
  if new.reponse_prestataire is not null then
    v_contenu := v_contenu || ' — ' || new.reponse_prestataire;
  end if;

  insert into public.notifications (user_id, type, titre, contenu, lien)
  values (new.user_id, 'reservation', v_titre, v_contenu, '/espace/voyageur#reservations');

  return new;
end;
$$;

drop trigger if exists reservation_requests_notifier_reponse on public.reservation_requests;
create trigger reservation_requests_notifier_reponse
after update of statut on public.reservation_requests
for each row execute procedure public.notifier_reponse_demande();

-- 9. Une candidature acceptée crée la fiche prestataire et fixe le métier
create or replace function public.slugifier(valeur text)
returns text
language sql
immutable
as $$
  select trim(both '-' from
    regexp_replace(
      lower(translate(coalesce(valeur, 'prestataire'),
        'àâäéèêëîïôöùûüçñÀÂÄÉÈÊËÎÏÔÖÙÛÜÇÑ',
        'aaaeeeeiioouuucnAAAEEEEIIOOUUUCN')),
      '[^a-z0-9]+', '-', 'g'
    )
  );
$$;
revoke all on function public.slugifier(text) from public, anon;
grant execute on function public.slugifier(text) to authenticated, service_role;

create or replace function public.creer_fiche_prestataire()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_metier text;
  v_slug text;
begin
  if new.statut <> 'acceptee' or old.statut is not distinct from 'acceptee' then
    return new;
  end if;

  v_metier := case
    when new.metier ilike '%guide%' then 'guide'
    when new.metier ilike '%artisan%' then 'artisan'
    else 'hebergement'
  end;

  v_slug := coalesce(nullif(public.slugifier(new.nom), ''), 'prestataire');

  begin
    insert into public.prestataires (profile_id, slug, nom, metier, ville, description)
    values (new.user_id, v_slug, new.nom, v_metier, new.ville, new.experience)
    on conflict (profile_id) do update
      set nom = excluded.nom,
          metier = excluded.metier,
          ville = excluded.ville,
          description = excluded.description;
  exception when unique_violation then
    -- le slug est déjà utilisé par un autre prestataire : on le rend unique
    insert into public.prestataires (profile_id, slug, nom, metier, ville, description)
    values (
      new.user_id,
      v_slug || '-' || substr(replace(new.id::text, '-', ''), 1, 6),
      new.nom, v_metier, new.ville, new.experience
    )
    on conflict (profile_id) do update
      set nom = excluded.nom,
          metier = excluded.metier,
          ville = excluded.ville,
          description = excluded.description;
  end;

  update public.profiles set metier = v_metier where id = new.user_id;

  return new;
end;
$$;

drop trigger if exists professional_applications_creer_fiche on public.professional_applications;
create trigger professional_applications_creer_fiche
after update of statut on public.professional_applications
for each row execute procedure public.creer_fiche_prestataire();

-- 10. Rattrapage pour les candidatures déjà acceptées
update public.profiles p
set metier = case
  when a.metier ilike '%guide%' then 'guide'
  when a.metier ilike '%artisan%' then 'artisan'
  else 'hebergement'
end
from public.professional_applications a
where a.user_id = p.id
  and a.statut = 'acceptee'
  and p.metier is null;

insert into public.prestataires (profile_id, slug, nom, metier, ville, description)
select
  a.user_id,
  coalesce(nullif(public.slugifier(a.nom), ''), 'prestataire'),
  a.nom,
  case
    when a.metier ilike '%guide%' then 'guide'
    when a.metier ilike '%artisan%' then 'artisan'
    else 'hebergement'
  end,
  a.ville,
  a.experience
from public.professional_applications a
where a.statut = 'acceptee'
  and not exists (select 1 from public.prestataires p where p.profile_id = a.user_id)
  and not exists (
    select 1 from public.prestataires p
    where p.slug = coalesce(nullif(public.slugifier(a.nom), ''), 'prestataire')
  );
