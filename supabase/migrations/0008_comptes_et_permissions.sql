-- =====================================================================
-- CasaTour — 0008 : comptes, statuts professionnels et équipe d'administration
-- À exécuter dans Supabase → SQL Editor → Run. Idempotent.
--
-- Modèle visé (cahier des charges §2.1, §4.1-4.3, §5.2) :
--   * inscription = compte voyageur (déjà le défaut de profiles.role) ;
--   * statuts professionnels multiples : une ligne professional_applications
--     acceptée par métier (le trigger creer_fiche_prestataire() met à jour
--     profiles.metier et crée la fiche prestataire) ;
--   * 1 administrateur principal (profiles.role = 'administrateur') ;
--   * 3 sous-administrateurs maximum (profiles.role = 'moderateur'), dont les
--     droits sont limités : jamais de commissions, paiements ni configuration
--     globale, sauf autorisation explicite du principal.
-- =====================================================================

-- 1. Droits accordés à un sous-administrateur (voir src/lib/roles.ts)
alter table public.profiles
  add column if not exists permissions text[] not null default '{}';

-- 2. Compte actif ou suspendu (suspension temporaire, §5.4)
alter table public.profiles
  add column if not exists est_actif boolean not null default true;

-- 3. Fonctions d'autorisation ------------------------------------------------

-- Mise à jour de is_moderator() pour tenir compte de est_actif (suspension).
create or replace function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role in ('moderateur', 'administrateur')
      and est_actif
  );
$$;
revoke all on function public.is_moderator() from public;
grant execute on function public.is_moderator() to authenticated;

-- Mise à jour de is_admin() pour tenir compte de est_actif (suspension).
-- Les policies existantes qui référencent is_admin() bénéficient automatiquement
-- de cette vérification, car elles appellent la fonction à l'exécution.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'administrateur'
      and est_actif
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create or replace function public.is_admin_principal()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and role = 'administrateur'
      and est_actif
  );
$$;
revoke all on function public.is_admin_principal() from public, anon;
grant execute on function public.is_admin_principal() to authenticated, service_role;

create or replace function public.a_permission(cle text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.est_actif
      and (
        p.role = 'administrateur'
        or (
          p.role = 'moderateur'
          and cle = any (p.permissions)
          and cle not in ('commissions_gerer', 'parametres_gerer', 'equipe_gerer', 'securite_gerer')
        )
      )
  );
$$;
revoke all on function public.a_permission(text) from public, anon;
grant execute on function public.a_permission(text) to authenticated, service_role;

-- 4. Lecture des profils par l'équipe d'administration ------------------------

drop policy if exists "L'administration lit tous les profils" on public.profiles;
create policy "L'administration lit tous les profils" on public.profiles
  for select to authenticated
  using (public.is_admin_principal() or public.is_moderator());

drop policy if exists "Le principal modifie les comptes" on public.profiles;
create policy "Le principal modifie les comptes" on public.profiles
  for update to authenticated
  using (public.is_admin_principal())
  with check (public.is_admin_principal());

-- 5. Plafond de trois sous-administrateurs -----------------------------------

create or replace function public.limiter_sous_admins()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_total integer;
begin
  if new.role = 'moderateur' and (old.role is distinct from 'moderateur') then
    select count(*) into v_total from public.profiles where role = 'moderateur';
    if v_total >= 3 then
      raise exception 'CasaTour autorise au maximum 3 sous-administrateurs (modérateurs).';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_limiter_sous_admins on public.profiles;
create trigger profiles_limiter_sous_admins
before insert or update of role on public.profiles
for each row execute procedure public.limiter_sous_admins();

-- 6. Journalisation des décisions d'administration ---------------------------

create or replace function public.journaliser_decision_pro()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.statut is distinct from old.statut and new.statut in ('acceptee', 'refusee', 'complement') then
    insert into public.admin_activity (action, detail, actor_id)
    values (
      'Candidature professionnelle ' || new.statut,
      coalesce(new.metier, 'métier inconnu') || ' — ' || coalesce(new.nom, ''),
      auth.uid()
    );
  end if;
  return new;
end;
$$;

drop trigger if exists professional_applications_journal on public.professional_applications;
create trigger professional_applications_journal
after update of statut on public.professional_applications
for each row execute procedure public.journaliser_decision_pro();

-- 7. Un statut professionnel accepté donne bien le rôle professionnel ---------

create or replace function public.accorder_role_professionnel()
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

drop trigger if exists professional_applications_role on public.professional_applications;
create trigger professional_applications_role
after update of statut on public.professional_applications
for each row execute procedure public.accorder_role_professionnel();

-- Contrôle final -------------------------------------------------------------
select
  (select count(*) from public.profiles where role = 'administrateur') as administrateurs_principaux,
  (select count(*) from public.profiles where role = 'moderateur') as sous_admins,
  (select count(*) from public.profiles where role = 'professionnel') as professionnels;
