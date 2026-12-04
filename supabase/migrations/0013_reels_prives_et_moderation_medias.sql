-- CasaTour — Reels éphémères : médias privés et modération des fichiers
-- À exécuter après 0009_publications_et_reels.sql.
--
-- Objectif : un Reel expiré ne doit plus être accessible, même par l'URL directe
-- de son fichier. Le bucket « reels » devient privé et les fichiers ne sont
-- servis qu'à travers des URL signées, délivrées uniquement tant que le Reel
-- n'est pas expiré (ou à son auteur et à l'administration).

-- 1) Chemin Storage du média, distinct de l'URL servie.
alter table public.community_reels add column if not exists media_path text;

-- Reprise des Reels créés avant cette migration (media_url = URL publique).
update public.community_reels
set media_path = split_part(media_url, '/reels/', 2)
where media_path is null
  and media_url like '%/reels/%';

update public.community_reels
set media_url = media_path
where media_path is not null
  and media_url like 'http%';

-- Un Reel sans chemin exploitable reste lisible par son auteur mais ne sera pas nettoyé.
comment on column public.community_reels.media_path is
  'Chemin de l''objet dans le bucket privé « reels ». Jamais modifiable par le client.';

-- 2) Bucket privé : plus d'accès anonyme direct au fichier.
update storage.buckets set public = false where id = 'reels';

drop policy if exists "Medias reels lisibles" on storage.objects;

-- Lecture réservée aux Reels encore actifs, à leur auteur et à l'administration.
drop policy if exists "Reels actifs lisibles" on storage.objects;
create policy "Reels actifs lisibles"
  on storage.objects
  for select to authenticated
  using (
    bucket_id = 'reels'
    and (
      public.is_admin()
      or (storage.foldername(name))[1] = auth.uid()::text
      or exists (
        select 1
        from public.community_reels r
        where r.media_path = storage.objects.name
          and r.expires_at > now()
      )
    )
  );

-- 3) Modération : l'administration peut supprimer les fichiers des publications
--    et des Reels, y compris ceux d'autres utilisateurs.
drop policy if exists "L'administration supprime les medias" on storage.objects;
create policy "L'administration supprime les medias"
  on storage.objects
  for delete to authenticated
  using (bucket_id in ('communaute', 'reels') and public.is_admin());

-- 4) Le propriétaire peut toujours supprimer son propre média (rappel explicite).
drop policy if exists "Un auteur supprime ses reels" on storage.objects;
create policy "Un auteur supprime ses reels"
  on storage.objects
  for delete to authenticated
  using (bucket_id = 'reels' and (storage.foldername(name))[1] = auth.uid()::text);

-- 5) Empêcher toute réécriture du chemin après création (ceinture et bretelles :
--    la mise à jour de la table est déjà retirée aux rôles client).
create or replace function public.community_reels_verrou_medias()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' then
    new.media_path := old.media_path;
    new.media_url := old.media_url;
    new.created_at := old.created_at;
    new.expires_at := old.expires_at;
  end if;
  return new;
end;
$$;

drop trigger if exists community_reels_verrou_medias on public.community_reels;
create trigger community_reels_verrou_medias
  before update on public.community_reels
  for each row execute function public.community_reels_verrou_medias();

-- 6) Index de recherche par chemin (nettoyage et URL signées).
create index if not exists community_reels_media_path_idx
  on public.community_reels (media_path);
