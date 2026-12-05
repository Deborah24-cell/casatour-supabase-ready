-- KasaConnect — 0015 : catalogue d'offres administrable
-- À exécuter après 0014 dans Supabase → SQL Editor → Run.

create table if not exists public.catalogue_offres (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind text not null check (kind in ('destination', 'guide', 'hebergement', 'activite', 'artisan')),
  nom text not null,
  description text not null default '',
  lieu text not null default '',
  prix integer not null default 0 check (prix >= 0),
  unite text not null default 'personne',
  image_url text,
  prestataire_slug text,
  metadata jsonb not null default '{}'::jsonb,
  actif boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists catalogue_offres_actif_idx
  on public.catalogue_offres (actif, kind, slug);

alter table public.catalogue_offres enable row level security;

drop policy if exists "Le catalogue actif est public" on public.catalogue_offres;
create policy "Le catalogue actif est public"
  on public.catalogue_offres for select
  using (actif = true);

drop policy if exists "Les administrateurs lisent tout le catalogue" on public.catalogue_offres;
create policy "Les administrateurs lisent tout le catalogue"
  on public.catalogue_offres for select
  using (public.is_admin());

drop policy if exists "Les administrateurs gerent le catalogue" on public.catalogue_offres;
create policy "Les administrateurs gerent le catalogue"
  on public.catalogue_offres for all
  using (public.is_admin())
  with check (public.is_admin());

drop trigger if exists catalogue_offres_set_updated_at on public.catalogue_offres;
create trigger catalogue_offres_set_updated_at
  before update on public.catalogue_offres
  for each row execute procedure public.set_updated_at();

grant select on public.catalogue_offres to anon, authenticated;
grant insert, update, delete on public.catalogue_offres to authenticated;
grant all on public.catalogue_offres to service_role;

insert into public.catalogue_offres
  (slug, kind, nom, description, lieu, prix, unite, image_url, prestataire_slug, metadata)
values
  ('pirogue-bolongs-elinkine', 'activite', 'Pirogue dans les bolongs', 'Une traversée paisible entre palétuviers et rizières.', 'Elinkine', 22000, 'personne', '/images/bolong.jpg', null, '{"duree":"3 h 30","guide":"Awa Diatta"}'),
  ('royaume-oussouye', 'activite', 'Sur les pas du royaume diola', 'Une journée culturelle dans le royaume d’Oussouye.', 'Oussouye', 30000, 'personne', '/images/roi-oussouye.jpg', 'malick-sane', '{"duree":"1 journée","guide":"Malick Sané"}'),
  ('carabane-nuit-etoiles', 'activite', 'Carabane, une nuit sous les étoiles', 'Traversée en pirogue, campement et nuit sous les étoiles.', 'Île de Carabane', 78000, 'personne', '/images/mangrove.jpg', 'campement-le-bolong', '{"duree":"2 jours / 1 nuit","guide":"Awa Diatta"}'),
  ('circuit-basse-casamance-3-jours', 'activite', 'Basse-Casamance en 3 jours', 'Un circuit entre fleuve, culture et océan.', 'Ziguinchor · Elinkine · Cap Skirring', 185000, 'personne', '/images/hero-casamance.jpg', null, '{"duree":"3 jours / 2 nuits","guide":"Awa Diatta & Malick Sané"}'),
  ('atelier-vannerie-mlomp', 'activite', 'Atelier de vannerie à Mlomp', 'Apprendre les gestes du tressage en rônier.', 'Mlomp', 12000, 'personne', '/images/artisanat.jpg', null, '{"duree":"2 h","guide":"Fatou Coly"}'),
  ('peche-pirogue-kafountine', 'activite', 'Matin de pêche à Kafountine', 'Sortir en pirogue avec les pêcheurs avant l’aube.', 'Kafountine', 25000, 'personne', '/images/plage.jpg', null, '{"duree":"4 h","guide":"Équipage du village"}')
on conflict (slug) do update set
  kind = excluded.kind,
  nom = excluded.nom,
  description = excluded.description,
  lieu = excluded.lieu,
  prix = excluded.prix,
  unite = excluded.unite,
  image_url = excluded.image_url,
  prestataire_slug = excluded.prestataire_slug,
  metadata = excluded.metadata;
