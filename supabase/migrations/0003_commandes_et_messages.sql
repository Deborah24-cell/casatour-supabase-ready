-- =====================================================================
-- CasaTour — 0003 : commandes artisanales et messagerie
-- À exécuter dans Supabase → SQL Editor → Run.
-- Idempotent : peut être relancé sans erreur.
-- =====================================================================

-- 1. Statut d'une commande artisanale
do $$ begin
  create type public.order_status as enum
    ('en_attente', 'confirmee', 'refusee', 'annulee', 'livree');
exception when duplicate_object then null; end $$;

-- 2. Commandes artisanales (boutique)
create table if not exists public.product_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  prestataire_id uuid references public.prestataires(id) on delete set null,
  produit_slug text not null,
  produit_nom text not null,
  quantite integer not null default 1 check (quantite > 0),
  prix_unitaire integer not null check (prix_unitaire >= 0),
  livraison text not null default 'Dakar'
    check (livraison in ('Dakar', 'Régions', 'International')),
  mode text not null default 'demande'
    check (mode in ('immediate', 'demande')),
  message text,
  statut public.order_status not null default 'en_attente',
  reponse_artisan text,
  traite_le timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists product_orders_user_idx
  on public.product_orders (user_id, created_at desc);
create index if not exists product_orders_prestataire_idx
  on public.product_orders (prestataire_id, created_at desc);

drop trigger if exists product_orders_set_updated_at on public.product_orders;
create trigger product_orders_set_updated_at before update on public.product_orders
for each row execute procedure public.set_updated_at();

alter table public.product_orders enable row level security;

drop policy if exists "Le client voit ses commandes" on public.product_orders;
create policy "Le client voit ses commandes" on public.product_orders
  for select to authenticated using (user_id = auth.uid());

drop policy if exists "L'artisan voit les commandes de sa fiche" on public.product_orders;
create policy "L'artisan voit les commandes de sa fiche" on public.product_orders
  for select to authenticated using (
    exists (
      select 1 from public.prestataires p
      where p.id = prestataire_id and p.profile_id = auth.uid()
    )
  );

drop policy if exists "Les administrateurs voient les commandes" on public.product_orders;
create policy "Les administrateurs voient les commandes" on public.product_orders
  for select to authenticated using (public.is_admin());

drop policy if exists "Un client cree sa commande" on public.product_orders;
create policy "Un client cree sa commande" on public.product_orders
  for insert to authenticated with check (user_id = auth.uid());

-- Les décisions passent par decider_commande() : aucune mise à jour directe.
grant select, insert on public.product_orders to authenticated;
grant all on public.product_orders to service_role;

-- 3. Messagerie : un fil par demande de réservation ou par commande
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  expediteur_id uuid not null references auth.users(id) on delete cascade,
  destinataire_id uuid not null references auth.users(id) on delete cascade,
  demande_id uuid references public.reservation_requests(id) on delete cascade,
  commande_id uuid references public.product_orders(id) on delete cascade,
  contenu text not null check (char_length(btrim(contenu)) between 1 and 2000),
  lu boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  constraint messages_correspondants_distincts check (expediteur_id <> destinataire_id),
  constraint messages_fil_unique check (
    (demande_id is not null and commande_id is null)
    or (demande_id is null and commande_id is not null)
  )
);

create index if not exists messages_demande_idx
  on public.messages (demande_id, created_at);
create index if not exists messages_commande_idx
  on public.messages (commande_id, created_at);

alter table public.messages enable row level security;

drop policy if exists "Chacun lit ses messages" on public.messages;
create policy "Chacun lit ses messages" on public.messages
  for select to authenticated using (
    expediteur_id = auth.uid() or destinataire_id = auth.uid() or public.is_admin()
  );

-- Écriture et marquage « lu » passent par les fonctions ci-dessous.
grant select on public.messages to authenticated;
grant all on public.messages to service_role;

-- 4. Commandes reçues par le prestataire connecté (avec l'identité du client)
create or replace function public.commandes_artisan()
returns table (
  id uuid,
  produit_slug text,
  produit_nom text,
  quantite integer,
  prix_unitaire integer,
  livraison text,
  mode text,
  statut public.order_status,
  message text,
  reponse_artisan text,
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
    o.id, o.produit_slug, o.produit_nom, o.quantite, o.prix_unitaire,
    o.livraison, o.mode, o.statut, o.message, o.reponse_artisan, o.created_at,
    nullif(btrim(concat_ws(' ', pr.prenom, pr.nom)), '') as client_nom,
    u.email::text as client_email,
    pr.telephone as client_telephone
  from public.product_orders o
  left join public.profiles pr on pr.id = o.user_id
  left join auth.users u on u.id = o.user_id
  where o.prestataire_id = public.prestataire_actif()
     or public.is_admin()
  order by o.created_at desc;
$$;
revoke all on function public.commandes_artisan() from public, anon;
grant execute on function public.commandes_artisan() to authenticated, service_role;

-- 5. Décision de l'artisan : confirmer, refuser, annuler ou marquer livrée
create or replace function public.decider_commande(
  p_id uuid,
  p_statut public.order_status,
  p_reponse text default null
)
returns public.order_status
language plpgsql
security definer
set search_path = public
as $$
declare
  v_prestataire uuid := public.prestataire_actif();
  v_client uuid;
begin
  if v_prestataire is null and not public.is_admin() then
    raise exception 'Aucune fiche prestataire active pour ce compte';
  end if;

  if p_statut not in ('confirmee', 'refusee', 'annulee', 'livree') then
    raise exception 'Statut non autorisé pour cette action';
  end if;

  select o.user_id into v_client
  from public.product_orders o
  where o.id = p_id
    and (o.prestataire_id = v_prestataire or public.is_admin());

  if v_client is null then
    raise exception 'Commande introuvable ou non rattachée à votre fiche';
  end if;

  update public.product_orders o
  set statut = p_statut,
      reponse_artisan = coalesce(nullif(btrim(p_reponse), ''), o.reponse_artisan),
      traite_le = timezone('utc', now())
  where o.id = p_id;

  return p_statut;
end;
$$;
revoke all on function public.decider_commande(uuid, public.order_status, text) from public, anon;
grant execute on function public.decider_commande(uuid, public.order_status, text)
  to authenticated, service_role;

-- 6. Messages d'un fil (et marquage « lu » des messages reçus)
create or replace function public.messages_du_fil(
  p_demande_id uuid default null,
  p_commande_id uuid default null
)
returns table (
  id uuid,
  contenu text,
  created_at timestamptz,
  lu boolean,
  de_moi boolean
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_moi uuid := auth.uid();
  v_client uuid;
  v_pro uuid;
begin
  if v_moi is null then
    raise exception 'Connexion requise pour lire la conversation';
  end if;

  if (p_demande_id is null) = (p_commande_id is null) then
    raise exception 'Indiquez exactement une conversation (demande ou commande)';
  end if;

  if p_demande_id is not null then
    select r.user_id, p.profile_id into v_client, v_pro
    from public.reservation_requests r
    left join public.prestataires p on p.id = r.prestataire_id
    where r.id = p_demande_id;
  else
    select o.user_id, p.profile_id into v_client, v_pro
    from public.product_orders o
    left join public.prestataires p on p.id = o.prestataire_id
    where o.id = p_commande_id;
  end if;

  if v_client is null then
    raise exception 'Conversation introuvable';
  end if;

  if v_moi <> v_client and v_moi is distinct from v_pro and not public.is_admin() then
    raise exception 'Conversation non accessible à ce compte';
  end if;

  update public.messages m
  set lu = true
  where m.destinataire_id = v_moi
    and m.lu = false
    and (
      (p_demande_id is not null and m.demande_id = p_demande_id)
      or (p_commande_id is not null and m.commande_id = p_commande_id)
    );

  return query
  select m.id, m.contenu, m.created_at, m.lu, (m.expediteur_id = v_moi) as de_moi
  from public.messages m
  where (p_demande_id is not null and m.demande_id = p_demande_id)
     or (p_commande_id is not null and m.commande_id = p_commande_id)
  order by m.created_at asc;
end;
$$;
revoke all on function public.messages_du_fil(uuid, uuid) from public, anon;
grant execute on function public.messages_du_fil(uuid, uuid) to authenticated, service_role;

-- 7. Envoi d'un message : le destinataire est l'autre partie du fil
create or replace function public.envoyer_message(
  p_contenu text,
  p_demande_id uuid default null,
  p_commande_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_moi uuid := auth.uid();
  v_client uuid;
  v_pro uuid;
  v_destinataire uuid;
  v_id uuid;
  v_contenu text := btrim(coalesce(p_contenu, ''));
begin
  if v_moi is null then
    raise exception 'Connexion requise pour envoyer un message';
  end if;

  if v_contenu = '' or char_length(v_contenu) > 2000 then
    raise exception 'Le message doit contenir entre 1 et 2000 caractères';
  end if;

  if (p_demande_id is null) = (p_commande_id is null) then
    raise exception 'Indiquez exactement une conversation (demande ou commande)';
  end if;

  if p_demande_id is not null then
    select r.user_id, p.profile_id into v_client, v_pro
    from public.reservation_requests r
    left join public.prestataires p on p.id = r.prestataire_id
    where r.id = p_demande_id;
  else
    select o.user_id, p.profile_id into v_client, v_pro
    from public.product_orders o
    left join public.prestataires p on p.id = o.prestataire_id
    where o.id = p_commande_id;
  end if;

  if v_client is null then
    raise exception 'Conversation introuvable';
  end if;

  v_destinataire := case
    when v_moi = v_client then v_pro
    when v_pro is not null and v_moi = v_pro then v_client
    else null
  end;

  if v_destinataire is null then
    raise exception 'Cette conversation n''est pas accessible à ce compte';
  end if;

  insert into public.messages (expediteur_id, destinataire_id, demande_id, commande_id, contenu)
  values (v_moi, v_destinataire, p_demande_id, p_commande_id, v_contenu)
  returning id into v_id;

  return v_id;
end;
$$;
revoke all on function public.envoyer_message(text, uuid, uuid) from public, anon;
grant execute on function public.envoyer_message(text, uuid, uuid) to authenticated, service_role;

-- 8. Notifications automatiques
create or replace function public.notifier_nouvelle_commande()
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

  select p.profile_id into v_profil
  from public.prestataires p
  where p.id = new.prestataire_id;

  if v_profil is null then
    return new;
  end if;

  insert into public.notifications (user_id, type, titre, contenu, lien)
  values (
    v_profil,
    'commande',
    'Nouvelle commande artisanale',
    new.produit_nom || ' · ' || new.quantite::text || ' pièce(s)',
    '/espace/professionnel#commandes'
  );

  return new;
end;
$$;

drop trigger if exists product_orders_notifier_nouvelle on public.product_orders;
create trigger product_orders_notifier_nouvelle
after insert on public.product_orders
for each row execute procedure public.notifier_nouvelle_commande();

create or replace function public.notifier_decision_commande()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_titre text;
begin
  if new.statut is not distinct from old.statut then
    return new;
  end if;

  v_titre := case new.statut
    when 'confirmee' then 'Commande confirmée'
    when 'refusee' then 'Commande refusée'
    when 'annulee' then 'Commande annulée'
    when 'livree' then 'Commande livrée'
    else 'Commande mise à jour'
  end;

  insert into public.notifications (user_id, type, titre, contenu, lien)
  values (
    new.user_id,
    'commande',
    v_titre,
    new.produit_nom
      || case when new.reponse_artisan is not null then ' — ' || new.reponse_artisan else '' end,
    '/espace/voyageur#commandes'
  );

  return new;
end;
$$;

drop trigger if exists product_orders_notifier_decision on public.product_orders;
create trigger product_orders_notifier_decision
after update of statut on public.product_orders
for each row execute procedure public.notifier_decision_commande();

create or replace function public.notifier_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profil uuid;
  v_lien text;
begin
  if new.commande_id is not null then
    select p.profile_id into v_profil
    from public.product_orders o
    left join public.prestataires p on p.id = o.prestataire_id
    where o.id = new.commande_id;

    v_lien := case
      when v_profil is not null and v_profil = new.destinataire_id
        then '/espace/professionnel#commandes'
      else '/espace/voyageur#commandes'
    end;
  else
    select p.profile_id into v_profil
    from public.reservation_requests r
    left join public.prestataires p on p.id = r.prestataire_id
    where r.id = new.demande_id;

    v_lien := case
      when v_profil is not null and v_profil = new.destinataire_id
        then '/espace/professionnel#demandes'
      else '/espace/voyageur#reservations'
    end;
  end if;

  insert into public.notifications (user_id, type, titre, contenu, lien)
  values (
    new.destinataire_id,
    'message',
    'Nouveau message',
    left(new.contenu, 140),
    v_lien
  );

  return new;
end;
$$;

drop trigger if exists messages_notifier_destinataire on public.messages;
create trigger messages_notifier_destinataire
after insert on public.messages
for each row execute procedure public.notifier_message();
