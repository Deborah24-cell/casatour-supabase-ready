-- =====================================================================
-- CasaTour — 0012 : durcissement de la création de fiche prestataire
-- À exécuter dans Supabase → SQL Editor → Run. Idempotent.
--
-- Problème (audit P0) : la policy « Un professionnel cree sa fiche »
-- permettait à tout utilisateur authentifié d'insérer une ligne dans
-- public.prestataires avec son propre profile_id, sans candidature acceptée.
-- =====================================================================

drop policy if exists "Un professionnel cree sa fiche" on public.prestataires;
create policy "Un professionnel cree sa fiche" on public.prestataires
  for insert to authenticated
  with check (
    profile_id = auth.uid()
    and exists (
      select 1 from public.professional_applications a
      where a.user_id = auth.uid()
        and a.statut = 'acceptee'
    )
  );
