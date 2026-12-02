-- =====================================================================
-- CasaTour — 0007 : pilotage, commissions et avis
-- À exécuter après 0006 dans Supabase > SQL Editor.
-- Idempotent : peut être relancé sans erreur.
-- =====================================================================

create table if not exists public.commission_settings (
  id uuid primary key default gen_random_uuid(),
  categorie text not null unique,
  taux numeric(5,2) not null check (taux between 0 and 100),
  actif boolean not null default true,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default timezone('utc', now())
);

insert into public.commission_settings (categorie, taux)
values
  ('Guides touristiques', 12),
  ('Hébergements', 10),
  ('Activités & circuits', 15),
  ('Artisanat', 8),
  ('Autres services', 10)
on conflict (categorie) do nothing;

alter table public.commission_settings enable row level security;
drop policy if exists "Les commissions actives sont publiques" on public.commission_settings;
create policy "Les commissions actives sont publiques" on public.commission_settings
  for select using (actif = true or public.is_admin());
drop policy if exists "Les administrateurs gerent les commissions" on public.commission_settings;
create policy "Les administrateurs gerent les commissions" on public.commission_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select on public.commission_settings to anon, authenticated;
grant insert, update, delete on public.commission_settings to authenticated;
grant all on public.commission_settings to service_role;

create table if not exists public.admin_activity (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  detail text not null default '',
  created_at timestamptz not null default timezone('utc', now())
);
create index if not exists admin_activity_created_idx on public.admin_activity (created_at desc);
alter table public.admin_activity enable row level security;
drop policy if exists "Les administrateurs lisent le journal" on public.admin_activity;
create policy "Les administrateurs lisent le journal" on public.admin_activity
  for select to authenticated using (public.is_admin());
grant select on public.admin_activity to authenticated;
grant all on public.admin_activity to service_role;

create or replace function public.journaliser_action_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null then
    insert into public.admin_activity (actor_id, action, detail)
    values (
      auth.uid(),
      case when tg_table_name = 'reservation_requests' then 'Réservation modifiée'
           when tg_table_name = 'professional_applications' then 'Candidature modifiée'
           when tg_table_name = 'product_orders' then 'Commande modifiée'
           else 'Donnée modifiée' end,
      tg_table_name || ' · ' || new.id::text
    );
  end if;
  return new;
end;
$$;

drop trigger if exists reservation_requests_journal on public.reservation_requests;
create trigger reservation_requests_journal after update on public.reservation_requests
for each row execute procedure public.journaliser_action_admin();
drop trigger if exists professional_applications_journal on public.professional_applications;
create trigger professional_applications_journal after update on public.professional_applications
for each row execute procedure public.journaliser_action_admin();
drop trigger if exists product_orders_journal on public.product_orders;
create trigger product_orders_journal after update on public.product_orders
for each row execute procedure public.journaliser_action_admin();

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  prestataire_id uuid references public.prestataires(id) on delete set null,
  reservation_id uuid references public.reservation_requests(id) on delete set null,
  order_id uuid references public.product_orders(id) on delete set null,
  note integer not null check (note between 1 and 5),
  titre text,
  texte text not null check (char_length(trim(texte)) between 5 and 2000),
  statut text not null default 'publie' check (statut in ('publie', 'masque', 'signale')),
  created_at timestamptz not null default timezone('utc', now()),
  constraint review_source_unique check (reservation_id is not null or order_id is not null)
);
create unique index if not exists reviews_one_per_reservation on public.reviews (user_id, reservation_id) where reservation_id is not null;
create unique index if not exists reviews_one_per_order on public.reviews (user_id, order_id) where order_id is not null;
create index if not exists reviews_prestataire_idx on public.reviews (prestataire_id, created_at desc);
alter table public.reviews enable row level security;
drop policy if exists "Les avis publies sont publics" on public.reviews;
create policy "Les avis publies sont publics" on public.reviews
  for select using (statut = 'publie' or user_id = auth.uid() or public.is_admin());
drop policy if exists "Un voyageur publie son avis" on public.reviews;
create policy "Un voyageur publie son avis" on public.reviews
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and (
      exists (select 1 from public.reservation_requests r where r.id = reservation_id and r.user_id = auth.uid() and r.statut in ('acceptee', 'payee'))
      or exists (select 1 from public.product_orders o where o.id = order_id and o.user_id = auth.uid() and o.statut in ('confirmee', 'livree'))
    )
  );
drop policy if exists "Un auteur modifie son avis" on public.reviews;
create policy "Un auteur modifie son avis" on public.reviews
  for update to authenticated using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());
grant select, insert, update on public.reviews to authenticated;
grant select on public.reviews to anon;
grant all on public.reviews to service_role;
