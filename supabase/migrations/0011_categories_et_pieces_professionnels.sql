-- KasaConnect — vérification des professionnels : catégories, statuts et pièces suivies
--
-- Lot L1 du cahier des charges « pièces justificatives ».
-- Contenu : 5 catégories professionnelles (restaurant exclu), statut par pièce,
-- type de pièce, deux nouveaux statuts de dossier, colonnes de suivi administratif
-- et politiques RLS associées.
--
-- Script idempotent : peut être relancé sans perte de données. Les dossiers et
-- pièces déjà enregistrés conservent `categorie` et `type` à NULL : ils restent
-- lisibles et ne sont pas reclassés automatiquement (voir docs/audit-verification-professionnels.md §6).

-- 1. Catégories professionnelles -------------------------------------------
-- Volontairement fermées : aucune catégorie « restaurant » n'est prévue.
do $$ begin
  create type public.professional_category as enum (
    'guide_touristique',
    'artisan',
    'gerant_hotel',
    'gerant_campement',
    'gerant_auberge'
  );
exception when duplicate_object then null; end $$;

-- 2. Statut de chaque pièce justificative ----------------------------------
do $$ begin
  create type public.document_status as enum (
    'non_fourni',
    'en_attente',
    'conforme',
    'non_conforme',
    'a_remplacer'
  );
exception when duplicate_object then null; end $$;

-- 3. Type de pièce ---------------------------------------------------------
-- Une valeur par exigence. Pour l'artisan, les deux valeurs `carte_pro_artisan`
-- et `attestation_chambre_metiers` sont alternatives : une seule suffit.
do $$ begin
  create type public.document_type as enum (
    'cni',
    'carte_pro_guide',
    'carte_pro_artisan',
    'attestation_chambre_metiers',
    'attestation_gerant',
    'agrement_touristique',
    'autorisation_exploitation',
    'autre'
  );
exception when duplicate_object then null; end $$;

-- 4. Nouveaux statuts de dossier -------------------------------------------
-- `en_cours` = dossier en cours de vérification, `suspendu` = accès
-- professionnels temporairement retirés. Les valeurs existantes sont conservées.
do $$ begin
  if not exists (
    select 1 from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    where t.typname = 'application_status' and e.enumlabel = 'en_cours'
  ) then
    alter type public.application_status add value 'en_cours';
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_enum e
    join pg_type t on t.oid = e.enumtypid
    where t.typname = 'application_status' and e.enumlabel = 'suspendu'
  ) then
    alter type public.application_status add value 'suspendu';
  end if;
end $$;

-- 5. Dossier professionnel : catégorie et suivi administratif --------------
alter table public.professional_applications
  add column if not exists categorie public.professional_category,
  add column if not exists prenom text,
  add column if not exists ninea text,
  add column if not exists informations_complementaires text,
  add column if not exists agrement_non_applicable boolean not null default false,
  add column if not exists agrement_non_applicable_motif text,
  add column if not exists motif_decision text,
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null;

-- Un dossier qui déclare l'agrément non applicable doit expliquer sa situation.
alter table public.professional_applications
  drop constraint if exists professional_applications_agrement_motif;
alter table public.professional_applications
  add constraint professional_applications_agrement_motif check (
    not agrement_non_applicable
    or length(btrim(coalesce(agrement_non_applicable_motif, ''))) > 0
  );

create index if not exists professional_applications_categorie_statut_idx
  on public.professional_applications (categorie, statut, created_at desc);

-- 6. Pièces justificatives : type, statut, versions et décision -------------
alter table public.professional_application_documents
  add column if not exists type public.document_type,
  add column if not exists statut public.document_status not null default 'en_attente',
  add column if not exists motif_refus text,
  add column if not exists version integer not null default 1,
  add column if not exists supersedes_id uuid references public.professional_application_documents(id) on delete set null,
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewed_by uuid references auth.users(id) on delete set null;

-- Un refus de pièce exige toujours une justification.
alter table public.professional_application_documents
  drop constraint if exists professional_application_documents_motif_refus;
alter table public.professional_application_documents
  add constraint professional_application_documents_motif_refus check (
    statut <> 'non_conforme'
    or length(btrim(coalesce(motif_refus, ''))) > 0
  );

-- Remplacer une pièce insère une nouvelle version : jamais deux fois la même.
create unique index if not exists professional_application_documents_version_uk
  on public.professional_application_documents (application_id, type, version)
  where type is not null;

create index if not exists professional_application_documents_statut_idx
  on public.professional_application_documents (application_id, statut);

-- 7. Politiques ------------------------------------------------------------
alter table public.professional_application_documents enable row level security;

-- Le candidat déclare une pièce en attente : il ne peut ni se valider lui-même,
-- ni renseigner un motif de refus ou un examinateur.
drop policy if exists "Un candidat ajoute ses justificatifs" on public.professional_application_documents;
create policy "Un candidat ajoute ses justificatifs"
  on public.professional_application_documents for insert to authenticated
  with check (
    user_id = auth.uid()
    and statut = 'en_attente'
    and motif_refus is null
    and reviewed_at is null
    and reviewed_by is null
    and exists (
      select 1 from public.professional_applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

-- Seuls les administrateurs statuent sur une pièce (conforme / non conforme…).
drop policy if exists "Les administrateurs traitent les justificatifs" on public.professional_application_documents;
create policy "Les administrateurs traitent les justificatifs"
  on public.professional_application_documents for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Une pièce déjà déposée n'est plus supprimée par le candidat : elle est
-- remplacée par une nouvelle version. La suppression reste possible tant que
-- le dossier est encore en attente (nettoyage d'un envoi interrompu).
drop policy if exists "Un candidat supprime ses justificatifs" on public.professional_application_documents;
create policy "Un candidat supprime ses justificatifs"
  on public.professional_application_documents for delete to authenticated
  using (
    (user_id = auth.uid() and exists (
      select 1 from public.professional_applications a
      where a.id = application_id and a.user_id = auth.uid() and a.statut = 'en_attente'
    ))
    or public.is_admin()
  );

grant select, insert, delete on public.professional_application_documents to authenticated;
grant update on public.professional_application_documents to authenticated;
grant all on public.professional_application_documents to service_role;
