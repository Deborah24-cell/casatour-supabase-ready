-- CasaTour — gestion des publications (modération) et Reels (expiration 24 h)

-- 1) Modération : l'administration peut supprimer n'importe quelle publication.
drop policy if exists "L'administration modère les publications" on public.community_posts;
create policy "L'administration modère les publications"
  on public.community_posts
  for delete to authenticated
  using (public.is_admin());

-- 2) Reels : contenu éphémère, visible 24 h exactement.
create table if not exists public.community_reels (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  auteur text not null,
  role text not null default 'Voyageur · Casamance',
  initiales text not null default 'VS',
  texte text not null default '',
  lieu text not null default 'Casamance',
  visibilite text not null default 'Public',
  media_url text not null,
  media_type text not null check (media_type in ('image', 'video')),
  created_at timestamptz not null default timezone('utc', now()),
  expires_at timestamptz not null default (timezone('utc', now()) + interval '24 hours'),
  constraint community_reels_contenu check (length(btrim(texte)) > 0 or media_url is not null)
);
create index if not exists community_reels_expires_idx on public.community_reels (expires_at);
create index if not exists community_reels_created_idx on public.community_reels (created_at desc);

alter table public.community_reels enable row level security;

-- Un Reel n'est visible que tant qu'il n'est pas expiré ; l'administration voit tout.
drop policy if exists "Les Reels actifs sont visibles" on public.community_reels;
create policy "Les Reels actifs sont visibles"
  on public.community_reels
  for select
  using (expires_at > now() or public.is_admin());

drop policy if exists "Un utilisateur publie son Reel" on public.community_reels;
create policy "Un utilisateur publie son Reel"
  on public.community_reels
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Un auteur supprime son Reel" on public.community_reels;
create policy "Un auteur supprime son Reel"
  on public.community_reels
  for delete to authenticated
  using (auth.uid() = user_id);

drop policy if exists "L'administration modère les Reels" on public.community_reels;
create policy "L'administration modère les Reels"
  on public.community_reels
  for delete to authenticated
  using (public.is_admin());

-- Empêcher la modification de expires_at / created_at par l'utilisateur.
revoke update on public.community_reels from anon, authenticated;
grant select on public.community_reels to anon;
grant select, insert, delete on public.community_reels to authenticated;
grant all on public.community_reels to service_role;

-- 3) Bucket Storage dédié aux Reels.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'reels', 'reels', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime']
)
on conflict (id) do update
set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Medias reels lisibles" on storage.objects;
create policy "Medias reels lisibles"
  on storage.objects
  for select using (bucket_id = 'reels');

drop policy if exists "Un membre televerse ses reels" on storage.objects;
create policy "Un membre televerse ses reels"
  on storage.objects
  for insert to authenticated
  with check (bucket_id = 'reels' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Un auteur supprime ses reels" on storage.objects;
create policy "Un auteur supprime ses reels"
  on storage.objects
  for delete to authenticated
  using (bucket_id = 'reels' and (storage.foldername(name))[1] = auth.uid()::text);