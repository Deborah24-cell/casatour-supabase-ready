-- =====================================================================
-- KasaConnect — 0014 : messagerie directe, notifications et Culture
-- À exécuter après 0013 dans Supabase → SQL Editor → Run.
-- Idempotent : peut être relancé sans erreur ni perte de données.
--
-- Cette migration NE remplace PAS la messagerie existante des demandes et
-- commandes (migration 0003) : elle ajoute les conversations privées entre
-- deux comptes, puis les notifications catégorisées et les contenus Culture.
-- =====================================================================

-- =====================================================================
-- 1. MESSAGERIE DIRECTE
-- =====================================================================

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  last_message_at timestamptz not null default timezone('utc', now()),
  conversation_type text not null default 'direct'
    check (conversation_type in ('direct', 'demande', 'commande', 'groupe')),
  sujet text,
  -- Référence facultative vers une offre, un produit ou une activité.
  offre_ref text,
  created_by uuid references auth.users(id) on delete set null
);

create index if not exists conversations_last_message_idx
  on public.conversations (last_message_at desc);

create table if not exists public.conversation_participants (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default timezone('utc', now()),
  last_read_at timestamptz,
  is_archived boolean not null default false,
  is_pinned boolean not null default false,
  is_muted boolean not null default false,
  unique (conversation_id, user_id)
);

create index if not exists conversation_participants_user_idx
  on public.conversation_participants (user_id, is_archived);

-- Colonnes ajoutées à la table messages existante (0003).
alter table public.messages
  add column if not exists conversation_id uuid references public.conversations(id) on delete cascade,
  add column if not exists message_type text not null default 'texte',
  add column if not exists attachment_url text,
  add column if not exists updated_at timestamptz,
  add column if not exists deleted_at timestamptz;

do $$ begin
  alter table public.messages add constraint messages_type_valide
    check (message_type in ('texte', 'image', 'document', 'audio', 'systeme'));
exception when duplicate_object then null; end $$;

-- Les conversations autorisent des messages plus longs que les anciens fils.
alter table public.messages drop constraint if exists messages_contenu_check;
do $$ begin
  alter table public.messages add constraint messages_contenu_check
    check (char_length(btrim(contenu)) between 1 and 4000);
exception when duplicate_object then null; end $$;

-- Un message appartient à exactement une cible : conversation, demande ou commande.
alter table public.messages drop constraint if exists messages_fil_unique;
do $$ begin
  alter table public.messages add constraint messages_cible_unique check (
    (case when conversation_id is not null then 1 else 0 end)
    + (case when demande_id is not null then 1 else 0 end)
    + (case when commande_id is not null then 1 else 0 end)
    = 1
  );
exception when duplicate_object then null; end $$;

create index if not exists messages_conversation_idx
  on public.messages (conversation_id, created_at);

create table if not exists public.message_attachments (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  file_url text not null,
  file_name text not null,
  file_type text,
  file_size bigint,
  created_at timestamptz not null default timezone('utc', now())
);
create index if not exists message_attachments_message_idx
  on public.message_attachments (message_id);

create table if not exists public.user_blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);
create index if not exists user_blocks_blocked_idx on public.user_blocks (blocked_id);

create table if not exists public.message_reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid references public.messages(id) on delete set null,
  cible_user_id uuid references auth.users(id) on delete set null,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (length(btrim(reason)) between 3 and 1000),
  status text not null default 'ouvert' check (status in ('ouvert', 'en_cours', 'traite', 'rejete')),
  created_at timestamptz not null default timezone('utc', now())
);
create index if not exists message_reports_status_idx
  on public.message_reports (status, created_at desc);

-- Présence et ouverture du profil à la prise de contact.
alter table public.profiles
  add column if not exists derniere_connexion timestamptz,
  add column if not exists contact_autorise boolean not null default false;

-- Un professionnel est joignable par défaut ; un voyageur choisit.
update public.profiles
set contact_autorise = true
where role in ('professionnel', 'moderateur', 'administrateur')
  and contact_autorise = false;

create or replace function public.est_participant(p_conversation uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.conversation_participants
    where conversation_id = p_conversation and user_id = auth.uid()
  );
$$;
revoke all on function public.est_participant(uuid) from public, anon;
grant execute on function public.est_participant(uuid) to authenticated, service_role;

create or replace function public.est_participant_texte(p_conversation text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return public.est_participant(p_conversation::uuid);
exception when others then
  return false;
end;
$$;
revoke all on function public.est_participant_texte(text) from public, anon;
grant execute on function public.est_participant_texte(text) to authenticated, service_role;

alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.message_attachments enable row level security;
alter table public.user_blocks enable row level security;
alter table public.message_reports enable row level security;

drop policy if exists "Les participants lisent leur conversation" on public.conversations;
create policy "Les participants lisent leur conversation" on public.conversations
  for select to authenticated using (public.est_participant(id));

drop policy if exists "Les participants lisent les membres" on public.conversation_participants;
create policy "Les participants lisent les membres" on public.conversation_participants
  for select to authenticated using (user_id = auth.uid() or public.est_participant(conversation_id));

drop policy if exists "Chacun lit ses messages" on public.messages;
create policy "Chacun lit ses messages" on public.messages
  for select to authenticated using (
    (conversation_id is not null and public.est_participant(conversation_id))
    or (
      conversation_id is null
      and (expediteur_id = auth.uid() or destinataire_id = auth.uid())
    )
  );

drop policy if exists "Les participants lisent les pieces jointes" on public.message_attachments;
create policy "Les participants lisent les pieces jointes" on public.message_attachments
  for select to authenticated using (
    exists (
      select 1 from public.messages m
      where m.id = message_id
        and (
          (m.conversation_id is not null and public.est_participant(m.conversation_id))
          or (
            m.conversation_id is null
            and (m.expediteur_id = auth.uid() or m.destinataire_id = auth.uid())
          )
        )
    )
  );

drop policy if exists "Chacun voit ses blocages" on public.user_blocks;
create policy "Chacun voit ses blocages" on public.user_blocks
  for select to authenticated using (blocker_id = auth.uid());

drop policy if exists "Chacun signale un message" on public.message_reports;
drop policy if exists "Chacun lit ses signalements" on public.message_reports;
create policy "Chacun lit ses signalements" on public.message_reports
  for select to authenticated using (reporter_id = auth.uid() or public.is_admin());

-- Écritures : uniquement par les fonctions security definer ci-dessous.
grant select on public.conversations, public.conversation_participants,
  public.message_attachments, public.user_blocks, public.message_reports,
  public.messages to authenticated;
revoke insert on public.message_reports from authenticated;
grant all on public.conversations, public.conversation_participants,
  public.message_attachments, public.user_blocks, public.message_reports
  to service_role;

-- 1.1 Annuaire des comptes joignables --------------------------------------
create or replace function public.annuaire_messagerie(p_recherche text default '')
returns table (
  id uuid, nom text, role text, metier text, avatar_url text, ville text, verifie boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    coalesce(nullif(btrim(concat_ws(' ', p.prenom, p.nom)), ''), 'Membre KasaConnect') as nom,
    p.role::text,
    p.metier,
    p.avatar_url,
    pr.ville,
    exists (
      select 1 from public.prestataires p2
      where p2.profile_id = p.id and p2.statut = 'actif'
    ) as verifie
  from public.profiles p
  left join lateral (
    select p3.ville from public.prestataires p3
    where p3.profile_id = p.id and p3.statut = 'actif'
    limit 1
  ) pr on true
  where auth.uid() is not null
    and p.id <> auth.uid()
    and p.est_actif
    and (p.role <> 'voyageur' or p.contact_autorise)
    and not exists (
      select 1 from public.user_blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = p.id)
         or (b.blocker_id = p.id and b.blocked_id = auth.uid())
    )
    and (
      btrim(coalesce(p_recherche, '')) = ''
      or coalesce(p.prenom, '') ilike '%' || btrim(p_recherche) || '%'
      or coalesce(p.nom, '') ilike '%' || btrim(p_recherche) || '%'
      or coalesce(p.metier, '') ilike '%' || btrim(p_recherche) || '%'
    )
  order by (p.role <> 'voyageur') desc, p.prenom nulls last, p.nom nulls last
  limit 25;
$$;
revoke all on function public.annuaire_messagerie(text) from public, anon;
grant execute on function public.annuaire_messagerie(text) to authenticated, service_role;

-- 1.2 Fiche publique minimale d'un correspondant --------------------------
create or replace function public.profil_messagerie(p_id uuid)
returns table (
  id uuid, nom text, role text, metier text, avatar_url text, ville text,
  description text, verifie boolean, derniere_connexion timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    p.id,
    coalesce(nullif(btrim(concat_ws(' ', p.prenom, p.nom)), ''), 'Membre KasaConnect'),
    p.role::text, p.metier, p.avatar_url,
    pr.ville, pr.description,
    exists (select 1 from public.prestataires p2 where p2.profile_id = p.id and p2.statut = 'actif'),
    case
      when exists (
        select 1
        from public.conversation_participants moi
        join public.conversation_participants autre
          on autre.conversation_id = moi.conversation_id
        where moi.user_id = auth.uid()
          and autre.user_id = p.id
      ) then p.derniere_connexion
      else null
    end
  from public.profiles p
  left join lateral (
    select p3.ville, p3.description from public.prestataires p3
    where p3.profile_id = p.id and p3.statut = 'actif'
    limit 1
  ) pr on true
  where auth.uid() is not null and p.id = p_id and p.est_actif
  limit 1;
$$;
revoke all on function public.profil_messagerie(uuid) from public, anon;
grant execute on function public.profil_messagerie(uuid) to authenticated, service_role;

-- 1.3 Démarrer (ou retrouver) une conversation privée ---------------------
create or replace function public.demarrer_conversation(
  p_autre uuid,
  p_sujet text default null,
  p_offre_ref text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_moi uuid := auth.uid();
  v_id uuid;
  v_actif boolean;
  v_role text;
  v_contact_autorise boolean;
begin
  if v_moi is null then raise exception 'Connexion requise'; end if;
  if p_autre is null or p_autre = v_moi then raise exception 'Destinataire invalide'; end if;

  select est_actif, role::text, contact_autorise
    into v_actif, v_role, v_contact_autorise
  from public.profiles where id = p_autre;
  if v_actif is not true then raise exception 'Ce compte n''est pas disponible'; end if;
  if v_role = 'voyageur' and v_contact_autorise is not true then
    raise exception 'Ce membre n''autorise pas les nouvelles prises de contact';
  end if;

  if exists (
    select 1 from public.user_blocks
    where (blocker_id = v_moi and blocked_id = p_autre)
       or (blocker_id = p_autre and blocked_id = v_moi)
  ) then
    raise exception 'La messagerie est bloquée entre ces comptes';
  end if;

  select c.id into v_id
  from public.conversations c
  join public.conversation_participants a on a.conversation_id = c.id and a.user_id = v_moi
  join public.conversation_participants b on b.conversation_id = c.id and b.user_id = p_autre
  where c.conversation_type = 'direct'
  limit 1;

  if v_id is not null then
    update public.conversation_participants
    set is_archived = false
    where conversation_id = v_id and user_id = v_moi;
    return v_id;
  end if;

  insert into public.conversations (conversation_type, sujet, offre_ref, created_by)
  values ('direct', nullif(btrim(coalesce(p_sujet, '')), ''), nullif(btrim(coalesce(p_offre_ref, '')), ''), v_moi)
  returning id into v_id;

  insert into public.conversation_participants (conversation_id, user_id)
  values (v_id, v_moi), (v_id, p_autre);

  return v_id;
end;
$$;
revoke all on function public.demarrer_conversation(uuid, text, text) from public, anon;
grant execute on function public.demarrer_conversation(uuid, text, text) to authenticated, service_role;

-- 1.4 Liste des conversations du compte connecté -------------------------
create or replace function public.mes_conversations()
returns table (
  id uuid,
  conversation_type text,
  sujet text,
  offre_ref text,
  autre_id uuid,
  autre_nom text,
  autre_role text,
  autre_metier text,
  autre_avatar text,
  autre_ville text,
  autre_verifie boolean,
  derniere_connexion timestamptz,
  dernier_message text,
  dernier_message_le timestamptz,
  dernier_message_de_moi boolean,
  non_lus bigint,
  est_epinglee boolean,
  est_archivee boolean,
  est_muet boolean
)
language sql
stable
security definer
set search_path = public
as $$
  select
    c.id,
    c.conversation_type,
    c.sujet,
    c.offre_ref,
    autre.user_id,
    coalesce(nullif(btrim(concat_ws(' ', p.prenom, p.nom)), ''), 'Membre KasaConnect') as autre_nom,
    p.role::text,
    p.metier,
    p.avatar_url,
    pr.ville,
    exists (select 1 from public.prestataires p2 where p2.profile_id = autre.user_id and p2.statut = 'actif'),
    p.derniere_connexion,
    lm.contenu,
    lm.created_at,
    coalesce(lm.expediteur_id = auth.uid(), false),
    (
      select count(*) from public.messages m2
      where m2.conversation_id = c.id
        and m2.destinataire_id = auth.uid()
        and m2.lu = false
        and m2.deleted_at is null
    ),
    moi.is_pinned,
    moi.is_archived,
    moi.is_muted
  from public.conversation_participants moi
  join public.conversations c on c.id = moi.conversation_id
  left join public.conversation_participants autre
    on autre.conversation_id = c.id and autre.user_id <> auth.uid()
  left join public.profiles p on p.id = autre.user_id
  left join lateral (
    select p3.ville from public.prestataires p3
    where p3.profile_id = autre.user_id and p3.statut = 'actif'
    limit 1
  ) pr on true
  left join lateral (
    select m.contenu, m.created_at, m.expediteur_id
    from public.messages m
    where m.conversation_id = c.id and m.deleted_at is null
    order by m.created_at desc
    limit 1
  ) lm on true
  where moi.user_id = auth.uid()
  order by moi.is_pinned desc, coalesce(lm.created_at, c.last_message_at) desc;
$$;
revoke all on function public.mes_conversations() from public, anon;
grant execute on function public.mes_conversations() to authenticated, service_role;

-- 1.5 Messages d'une conversation (marque les messages reçus comme lus) ---
create or replace function public.messages_conversation(p_conversation uuid)
returns table (
  id uuid,
  contenu text,
  created_at timestamptz,
  lu boolean,
  de_moi boolean,
  message_type text,
  attachment_url text,
  attachment_name text,
  reply_to uuid,
  supprime boolean,
  expediteur_id uuid
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_moi uuid := auth.uid();
begin
  if v_moi is null then raise exception 'Connexion requise'; end if;
  if not public.est_participant(p_conversation) then
    raise exception 'Conversation non accessible à ce compte';
  end if;

  update public.messages m
  set lu = true
  where m.conversation_id = p_conversation
    and m.destinataire_id = v_moi
    and m.lu = false;

  update public.conversation_participants
  set last_read_at = timezone('utc', now())
  where conversation_id = p_conversation and user_id = v_moi;

  return query
  select
    m.id,
    m.contenu,
    m.created_at,
    m.lu,
    (m.expediteur_id = v_moi) as de_moi,
    m.message_type,
    coalesce(a.file_url, m.attachment_url),
    a.file_name,
    m.reply_to_message_id,
    (m.deleted_at is not null) as supprime,
    m.expediteur_id
  from public.messages m
  left join lateral (
    select ma.file_url, ma.file_name from public.message_attachments ma
    where ma.message_id = m.id
    order by ma.created_at asc
    limit 1
  ) a on true
  where m.conversation_id = p_conversation
  order by m.created_at asc;
end;
$$;
revoke all on function public.messages_conversation(uuid) from public, anon;
grant execute on function public.messages_conversation(uuid) to authenticated, service_role;

-- 1.6 Envoi d'un message ---------------------------------------------------
create or replace function public.envoyer_message_conversation(
  p_conversation uuid,
  p_contenu text,
  p_type text default 'texte',
  p_reply uuid default null,
  p_fichier_url text default null,
  p_fichier_nom text default null,
  p_fichier_type text default null,
  p_fichier_taille bigint default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_moi uuid := auth.uid();
  v_autre uuid;
  v_id uuid;
  v_contenu text := btrim(coalesce(p_contenu, ''));
  v_muet boolean;
begin
  if v_moi is null then raise exception 'Connexion requise pour envoyer un message'; end if;
  if not public.est_participant(p_conversation) then
    raise exception 'Conversation non accessible à ce compte';
  end if;

  if p_type not in ('texte', 'image', 'document', 'audio', 'systeme') then
    raise exception 'Type de message inconnu';
  end if;

  if v_contenu = '' and p_fichier_url is null then
    raise exception 'Le message ne peut pas être vide';
  end if;
  if char_length(v_contenu) > 4000 then
    raise exception 'Le message ne peut pas dépasser 4000 caractères';
  end if;

  select user_id into v_autre
  from public.conversation_participants
  where conversation_id = p_conversation and user_id <> v_moi
  limit 1;

  if v_autre is null then raise exception 'Conversation sans destinataire'; end if;

  if exists (
    select 1 from public.user_blocks
    where (blocker_id = v_moi and blocked_id = v_autre)
       or (blocker_id = v_autre and blocked_id = v_moi)
  ) then
    raise exception 'La messagerie est bloquée avec ce compte';
  end if;

  -- Limitation simple contre le spam : 30 messages par minute et par compte.
  if (select count(*) from public.messages
      where expediteur_id = v_moi and created_at > now() - interval '1 minute') >= 30 then
    raise exception 'Trop de messages envoyés. Patientez une minute.';
  end if;

  insert into public.messages (
    conversation_id, expediteur_id, destinataire_id, contenu,
    message_type, reply_to_message_id, attachment_url, updated_at
  )
  values (
    p_conversation, v_moi, v_autre, coalesce(nullif(v_contenu, ''), p_fichier_nom, 'Pièce jointe'),
    p_type, p_reply, p_fichier_url, timezone('utc', now())
  )
  returning id into v_id;

  if p_fichier_url is not null then
    insert into public.message_attachments (message_id, file_url, file_name, file_type, file_size)
    values (v_id, p_fichier_url, coalesce(nullif(btrim(p_fichier_nom), ''), 'piece-jointe'),
      p_fichier_type, p_fichier_taille);
  end if;

  update public.conversations
  set last_message_at = timezone('utc', now()),
      updated_at = timezone('utc', now())
  where id = p_conversation;

  -- Un message reçu sort la conversation des archives du destinataire.
  update public.conversation_participants
  set is_archived = false
  where conversation_id = p_conversation and user_id = v_autre and is_archived = true;

  select is_muted into v_muet
  from public.conversation_participants
  where conversation_id = p_conversation and user_id = v_autre;

  return v_id;
end;
$$;
revoke all on function public.envoyer_message_conversation(uuid, text, text, uuid, text, text, text, bigint) from public, anon;
grant execute on function public.envoyer_message_conversation(uuid, text, text, uuid, text, text, text, bigint) to authenticated, service_role;

-- 1.7 Modifier / supprimer son propre message -----------------------------
create or replace function public.modifier_message(p_id uuid, p_contenu text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_moi uuid := auth.uid();
  v_contenu text := btrim(coalesce(p_contenu, ''));
begin
  if v_contenu = '' or char_length(v_contenu) > 4000 then
    raise exception 'Contenu du message invalide';
  end if;

  update public.messages
  set contenu = v_contenu, updated_at = timezone('utc', now())
  where id = p_id
    and expediteur_id = v_moi
    and deleted_at is null
    and conversation_id is not null
    and created_at > now() - interval '15 minutes';

  if not found then
    raise exception 'Ce message ne peut plus être modifié';
  end if;
end;
$$;
revoke all on function public.modifier_message(uuid, text) from public, anon;
grant execute on function public.modifier_message(uuid, text) to authenticated, service_role;

create or replace function public.supprimer_message(p_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.messages
  set deleted_at = timezone('utc', now()), contenu = '[message supprimé]'
  where id = p_id and expediteur_id = auth.uid() and conversation_id is not null;

  if not found then
    raise exception 'Ce message ne peut pas être supprimé';
  end if;
end;
$$;
revoke all on function public.supprimer_message(uuid) from public, anon;
grant execute on function public.supprimer_message(uuid) to authenticated, service_role;

-- 1.8 Archivage, épinglage, sourdine, retrait de la liste ------------------
create or replace function public.regler_conversation(
  p_conversation uuid,
  p_archive boolean default null,
  p_epingle boolean default null,
  p_muet boolean default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.est_participant(p_conversation) then
    raise exception 'Conversation non accessible';
  end if;

  update public.conversation_participants
  set is_archived = coalesce(p_archive, is_archived),
      is_pinned = coalesce(p_epingle, is_pinned),
      is_muted = coalesce(p_muet, is_muted)
  where conversation_id = p_conversation and user_id = auth.uid();
end;
$$;
revoke all on function public.regler_conversation(uuid, boolean, boolean, boolean) from public, anon;
grant execute on function public.regler_conversation(uuid, boolean, boolean, boolean) to authenticated, service_role;

create or replace function public.retirer_conversation(p_conversation uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.conversation_participants
  where conversation_id = p_conversation and user_id = auth.uid();
end;
$$;
revoke all on function public.retirer_conversation(uuid) from public, anon;
grant execute on function public.retirer_conversation(uuid) to authenticated, service_role;

-- 1.9 Blocage et signalement ----------------------------------------------
create or replace function public.bloquer_utilisateur(p_cible uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  if p_cible = auth.uid() then raise exception 'Blocage impossible'; end if;
  insert into public.user_blocks (blocker_id, blocked_id)
  values (auth.uid(), p_cible)
  on conflict (blocker_id, blocked_id) do nothing;
end;
$$;
revoke all on function public.bloquer_utilisateur(uuid) from public, anon;
grant execute on function public.bloquer_utilisateur(uuid) to authenticated, service_role;

create or replace function public.debloquer_utilisateur(p_cible uuid)
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.user_blocks where blocker_id = auth.uid() and blocked_id = p_cible;
$$;
revoke all on function public.debloquer_utilisateur(uuid) from public, anon;
grant execute on function public.debloquer_utilisateur(uuid) to authenticated, service_role;

create or replace function public.signaler_message(p_message uuid, p_motif text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_cible uuid;
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  if length(btrim(coalesce(p_motif, ''))) < 3 then
    raise exception 'Précisez le motif du signalement';
  end if;

  select expediteur_id into v_cible
  from public.messages
  where id = p_message
    and (
      (conversation_id is not null and public.est_participant(conversation_id))
      or (
        conversation_id is null
        and (expediteur_id = auth.uid() or destinataire_id = auth.uid())
      )
    );

  if v_cible is null then raise exception 'Message introuvable'; end if;

  insert into public.message_reports (message_id, cible_user_id, reporter_id, reason)
  values (p_message, v_cible, auth.uid(), btrim(p_motif))
  returning id into v_id;

  return v_id;
end;
$$;
revoke all on function public.signaler_message(uuid, text) from public, anon;
grant execute on function public.signaler_message(uuid, text) to authenticated, service_role;

create or replace function public.signaler_utilisateur(p_cible uuid, p_motif text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  if p_cible = auth.uid() then raise exception 'Signalement impossible'; end if;
  if length(btrim(coalesce(p_motif, ''))) < 3 then
    raise exception 'Précisez le motif du signalement';
  end if;

  insert into public.message_reports (cible_user_id, reporter_id, reason)
  values (p_cible, auth.uid(), btrim(p_motif))
  returning id into v_id;

  return v_id;
end;
$$;
revoke all on function public.signaler_utilisateur(uuid, text) from public, anon;
grant execute on function public.signaler_utilisateur(uuid, text) to authenticated, service_role;

create or replace function public.mes_blocages()
returns table (id uuid, nom text)
language sql
stable
security definer
set search_path = public
as $$
  select b.blocked_id,
    coalesce(nullif(btrim(concat_ws(' ', p.prenom, p.nom)), ''), 'Membre KasaConnect')
  from public.user_blocks b
  left join public.profiles p on p.id = b.blocked_id
  where b.blocker_id = auth.uid()
  order by b.created_at desc;
$$;
revoke all on function public.mes_blocages() from public, anon;
grant execute on function public.mes_blocages() to authenticated, service_role;

-- 1.10 Présence ------------------------------------------------------------
create or replace function public.signaler_presence()
returns void
language sql
security definer
set search_path = public
as $$
  update public.profiles
  set derniere_connexion = timezone('utc', now())
  where id = auth.uid();
$$;
revoke all on function public.signaler_presence() from public, anon;
grant execute on function public.signaler_presence() to authenticated, service_role;

create or replace function public.regler_contact_autorise(p_autorise boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'Connexion requise'; end if;
  update public.profiles
  set contact_autorise = p_autorise
  where id = auth.uid();
end;
$$;
revoke all on function public.regler_contact_autorise(boolean) from public, anon;
grant execute on function public.regler_contact_autorise(boolean) to authenticated, service_role;

-- =====================================================================
-- 2. NOTIFICATIONS : CATÉGORIES ET PRÉFÉRENCES
-- =====================================================================

alter table public.notifications
  add column if not exists categorie text,
  add column if not exists target_url text,
  add column if not exists read_at timestamptz,
  add column if not exists data jsonb;

update public.notifications
set categorie = case
  when type in ('message') then 'messages'
  when type in ('demande', 'reservation') then 'reservations'
  when type in ('commande') then 'commandes'
  when type in ('admin', 'candidature') then 'administration'
  when type in ('culture', 'evenement') then 'culture'
  else 'plateforme'
end
where categorie is null;

update public.notifications
set target_url = lien
where target_url is null and lien is not null;

create index if not exists notifications_user_non_lues_idx
  on public.notifications (user_id, created_at desc)
  where lu = false;

drop policy if exists "Chacun supprime ses notifications" on public.notifications;
create policy "Chacun supprime ses notifications" on public.notifications
  for delete to authenticated using (auth.uid() = user_id);

create table if not exists public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  categorie text not null check (categorie in (
    'messages', 'reservations', 'commandes', 'communaute',
    'culture', 'administration', 'plateforme', 'securite'
  )),
  in_app_enabled boolean not null default true,
  email_enabled boolean not null default false,
  push_enabled boolean not null default false,
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, categorie)
);

alter table public.notification_preferences enable row level security;
drop policy if exists "Chacun lit ses preferences" on public.notification_preferences;
create policy "Chacun lit ses preferences" on public.notification_preferences
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "Chacun ecrit ses preferences" on public.notification_preferences;
create policy "Chacun ecrit ses preferences" on public.notification_preferences
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Chacun modifie ses preferences" on public.notification_preferences;
create policy "Chacun modifie ses preferences" on public.notification_preferences
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "Chacun supprime ses preferences" on public.notification_preferences;
create policy "Chacun supprime ses preferences" on public.notification_preferences
  for delete to authenticated using (user_id = auth.uid());

grant select, insert, update, delete on public.notification_preferences to authenticated;
grant all on public.notification_preferences to service_role;

-- Les notifications de sécurité et d'administration ne sont jamais désactivables.
create or replace function public.notification_active(p_user uuid, p_categorie text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when p_categorie in ('securite', 'administration') then true
    else coalesce(
      (select in_app_enabled from public.notification_preferences
       where user_id = p_user and categorie = p_categorie),
      true
    )
  end;
$$;
revoke all on function public.notification_active(uuid, text) from public, anon;
grant execute on function public.notification_active(uuid, text) to authenticated, service_role;

-- Regroupement des notifications de messages : une seule notification non lue
-- par conversation, actualisée au fil des messages reçus.
create or replace function public.notifier_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profil uuid;
  v_lien text;
  v_categorie text := 'messages';
  v_existante uuid;
  v_nom text;
begin
  if new.conversation_id is not null then
    if not public.notification_active(new.destinataire_id, 'messages') then
      return new;
    end if;

    -- Une conversation mise en sourdine ne crée aucune notification.
    if exists (
      select 1 from public.conversation_participants cp
      where cp.conversation_id = new.conversation_id
        and cp.user_id = new.destinataire_id
        and cp.is_muted
    ) then
      return new;
    end if;

    v_lien := '/messagerie?conversation=' || new.conversation_id::text;
    select coalesce(nullif(btrim(concat_ws(' ', pr.prenom, pr.nom)), ''), 'Un membre')
      into v_nom
    from public.profiles pr where pr.id = new.expediteur_id;

    select n.id into v_existante
    from public.notifications n
    where n.user_id = new.destinataire_id
      and n.categorie = 'messages'
      and n.target_url = v_lien
      and n.lu = false
      and n.created_at > now() - interval '15 minutes'
    order by n.created_at desc
    limit 1;

    if v_existante is not null then
      update public.notifications
      set titre = 'Nouveau message de ' || v_nom,
          contenu = left(new.contenu, 140),
          created_at = timezone('utc', now()),
          data = jsonb_build_object('conversation_id', new.conversation_id)
      where id = v_existante;
    else
      insert into public.notifications (
        user_id, type, titre, contenu, lien, categorie, target_url, data
      )
      values (
        new.destinataire_id, 'message',
        'Nouveau message de ' || v_nom,
        left(new.contenu, 140),
        v_lien, 'messages', v_lien,
        jsonb_build_object('conversation_id', new.conversation_id)
      );
    end if;

    return new;
  end if;

  -- Anciens fils liés à une demande ou une commande (migration 0003).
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
    v_categorie := 'commandes';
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
    v_categorie := 'reservations';
  end if;

  if not public.notification_active(new.destinataire_id, v_categorie) then
    return new;
  end if;

  insert into public.notifications (user_id, type, titre, contenu, lien, categorie, target_url)
  values (
    new.destinataire_id, 'message', 'Nouveau message', left(new.contenu, 140),
    v_lien, v_categorie, v_lien
  );

  return new;
end;
$$;

-- Les notifications de réservation et de commande reçoivent leur catégorie.
create or replace function public.notifier_nouvelle_demande()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profil uuid;
begin
  if new.prestataire_id is null then return new; end if;
  select p.profile_id into v_profil from public.prestataires p where p.id = new.prestataire_id;
  if v_profil is null or not public.notification_active(v_profil, 'reservations') then
    return new;
  end if;
  insert into public.notifications (user_id, type, titre, contenu, lien, categorie, target_url)
  values (
    v_profil, 'demande', 'Nouvelle demande de réservation',
    new.offre_nom || ' · ' || new.personnes || ' voyageur(s)',
    '/espace/professionnel#demandes', 'reservations', '/espace/professionnel#demandes'
  );
  return new;
end;
$$;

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
  if new.statut is not distinct from old.statut then return new; end if;
  if not public.notification_active(new.user_id, 'reservations') then return new; end if;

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

  insert into public.notifications (user_id, type, titre, contenu, lien, categorie, target_url)
  values (new.user_id, 'reservation', v_titre, v_contenu,
    '/espace/voyageur#reservations', 'reservations', '/espace/voyageur#reservations');
  return new;
end;
$$;

create or replace function public.notifier_nouvelle_commande()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_profil uuid;
begin
  if new.prestataire_id is null then return new; end if;
  select p.profile_id into v_profil from public.prestataires p where p.id = new.prestataire_id;
  if v_profil is null or not public.notification_active(v_profil, 'commandes') then return new; end if;

  insert into public.notifications (user_id, type, titre, contenu, lien, categorie, target_url)
  values (
    v_profil, 'commande', 'Nouvelle commande artisanale',
    new.produit_nom || ' · ' || new.quantite::text || ' pièce(s)',
    '/espace/professionnel#commandes', 'commandes', '/espace/professionnel#commandes'
  );
  return new;
end;
$$;

create or replace function public.notifier_decision_commande()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_titre text;
begin
  if new.statut is not distinct from old.statut then return new; end if;
  if not public.notification_active(new.user_id, 'commandes') then return new; end if;

  v_titre := case new.statut
    when 'confirmee' then 'Commande confirmée'
    when 'refusee' then 'Commande refusée'
    when 'annulee' then 'Commande annulée'
    when 'livree' then 'Commande livrée'
    else 'Commande mise à jour'
  end;

  insert into public.notifications (user_id, type, titre, contenu, lien, categorie, target_url)
  values (new.user_id, 'commande', v_titre,
    new.produit_nom || case when new.reponse_artisan is not null then ' — ' || new.reponse_artisan else '' end,
    '/espace/voyageur#commandes', 'commandes', '/espace/voyageur#commandes');
  return new;
end;
$$;

create or replace function public.notifier_decision_candidature()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_titre text;
begin
  if new.statut is not distinct from old.statut
     or new.statut not in ('acceptee', 'refusee', 'complement') then
    return new;
  end if;

  v_titre := case new.statut
    when 'acceptee' then 'Votre candidature professionnelle a été acceptée'
    when 'refusee' then 'Votre candidature professionnelle a été refusée'
    else 'Un complément est demandé pour votre candidature'
  end;

  insert into public.notifications (user_id, type, titre, contenu, lien, categorie, target_url)
  values (
    new.user_id, 'candidature', v_titre, new.metier || ' · ' || new.ville,
    '/espace/professionnel', 'administration', '/espace/professionnel'
  );
  return new;
end;
$$;

drop trigger if exists professional_applications_notifier_decision on public.professional_applications;
create trigger professional_applications_notifier_decision
after update of statut on public.professional_applications
for each row execute procedure public.notifier_decision_candidature();

-- =====================================================================
-- 3. CULTURE
-- =====================================================================

create or replace function public.culture_moderateur_actif()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and est_actif
      and role in ('moderateur', 'administrateur')
  );
$$;
revoke all on function public.culture_moderateur_actif() from public, anon;
grant execute on function public.culture_moderateur_actif() to authenticated, service_role;

create table if not exists public.cultural_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  ordre integer not null default 0,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.cultural_contents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 3 and 200),
  slug text unique,
  description text,
  content text,
  category_id uuid references public.cultural_categories(id) on delete set null,
  territory text,
  locality text,
  community text,
  cover_image text,
  author_id uuid references auth.users(id) on delete set null,
  status text not null default 'brouillon'
    check (status in ('brouillon', 'en_attente', 'publie', 'archive')),
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists cultural_contents_status_idx
  on public.cultural_contents (status, published_at desc);
create index if not exists cultural_contents_categorie_idx
  on public.cultural_contents (category_id, status);
create index if not exists cultural_contents_territoire_idx
  on public.cultural_contents (territory, community);

create table if not exists public.cultural_media (
  id uuid primary key default gen_random_uuid(),
  content_id uuid not null references public.cultural_contents(id) on delete cascade,
  media_type text not null check (media_type in ('image', 'video', 'audio', 'document')),
  media_url text not null,
  caption text,
  created_at timestamptz not null default timezone('utc', now())
);
create index if not exists cultural_media_content_idx on public.cultural_media (content_id);

create table if not exists public.cultural_events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 3 and 200),
  slug text unique,
  description text,
  location text,
  territory text,
  category_id uuid references public.cultural_categories(id) on delete set null,
  start_date date not null,
  end_date date,
  start_time time,
  organizer_id uuid references auth.users(id) on delete set null,
  organizer_name text,
  cover_image text,
  conditions text,
  contact text,
  status text not null default 'brouillon'
    check (status in ('brouillon', 'en_attente', 'publie', 'archive')),
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint cultural_events_dates check (end_date is null or end_date >= start_date)
);
create index if not exists cultural_events_date_idx
  on public.cultural_events (status, start_date);

create table if not exists public.cultural_sources (
  id uuid primary key default gen_random_uuid(),
  content_id uuid references public.cultural_contents(id) on delete cascade,
  source_title text not null,
  source_url text,
  author_or_organization text,
  publication_date date,
  created_at timestamptz not null default timezone('utc', now())
);
create index if not exists cultural_sources_content_idx on public.cultural_sources (content_id);

-- Slug automatique, sans écraser un slug fourni.
create or replace function public.culture_slugifier()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.slug is null or btrim(new.slug) = '' then
    new.slug := coalesce(nullif(public.slugifier(new.title), ''), 'contenu')
      || '-' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;
  if new.status = 'publie' and new.published_at is null then
    new.published_at := timezone('utc', now());
  end if;
  new.updated_at := timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists cultural_contents_slug on public.cultural_contents;
create trigger cultural_contents_slug
before insert or update on public.cultural_contents
for each row execute procedure public.culture_slugifier();

drop trigger if exists cultural_events_slug on public.cultural_events;
create trigger cultural_events_slug
before insert or update on public.cultural_events
for each row execute procedure public.culture_slugifier();

create or replace function public.notifier_statut_contenu_culture()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is not distinct from old.status
     or new.status not in ('publie', 'archive')
     or new.author_id is null
     or not public.notification_active(new.author_id, 'culture') then
    return new;
  end if;

  insert into public.notifications (user_id, type, titre, contenu, lien, categorie, target_url, data)
  values (
    new.author_id,
    'culture',
    case when new.status = 'publie' then 'Votre contenu culturel est publié' else 'Votre contenu culturel a été archivé' end,
    new.title,
    case when new.status = 'publie' then '/culture/' || new.slug else '/culture/contribuer' end,
    'culture',
    case when new.status = 'publie' then '/culture/' || new.slug else '/culture/contribuer' end,
    jsonb_build_object('content_id', new.id, 'status', new.status)
  );
  return new;
end;
$$;

drop trigger if exists cultural_contents_notifier_statut on public.cultural_contents;
create trigger cultural_contents_notifier_statut
after update of status on public.cultural_contents
for each row execute procedure public.notifier_statut_contenu_culture();

create or replace function public.notifier_statut_evenement_culture()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is not distinct from old.status
     or new.status not in ('publie', 'archive')
     or new.organizer_id is null
     or not public.notification_active(new.organizer_id, 'culture') then
    return new;
  end if;

  insert into public.notifications (user_id, type, titre, contenu, lien, categorie, target_url, data)
  values (
    new.organizer_id,
    'culture',
    case when new.status = 'publie' then 'Votre événement culturel est publié' else 'Votre événement culturel a été archivé' end,
    new.title,
    case when new.status = 'publie' then '/culture/evenements/' || new.slug else '/culture/contribuer' end,
    'culture',
    case when new.status = 'publie' then '/culture/evenements/' || new.slug else '/culture/contribuer' end,
    jsonb_build_object('event_id', new.id, 'status', new.status)
  );
  return new;
end;
$$;

drop trigger if exists cultural_events_notifier_statut on public.cultural_events;
create trigger cultural_events_notifier_statut
after update of status on public.cultural_events
for each row execute procedure public.notifier_statut_evenement_culture();

alter table public.cultural_categories enable row level security;
alter table public.cultural_contents enable row level security;
alter table public.cultural_media enable row level security;
alter table public.cultural_events enable row level security;
alter table public.cultural_sources enable row level security;

drop policy if exists "Les categories culturelles sont publiques" on public.cultural_categories;
create policy "Les categories culturelles sont publiques" on public.cultural_categories
  for select using (true);
drop policy if exists "L'administration gere les categories" on public.cultural_categories;
create policy "L'administration gere les categories" on public.cultural_categories
  for all to authenticated using (public.culture_moderateur_actif()) with check (public.culture_moderateur_actif());

drop policy if exists "Les contenus publies sont publics" on public.cultural_contents;
create policy "Les contenus publies sont publics" on public.cultural_contents
  for select using (
    status = 'publie'
    or author_id = auth.uid()
    or public.culture_moderateur_actif()
  );
drop policy if exists "Un auteur propose un contenu" on public.cultural_contents;
create policy "Un auteur propose un contenu" on public.cultural_contents
  for insert to authenticated
  with check (author_id = auth.uid() and status in ('brouillon', 'en_attente'));
drop policy if exists "Un auteur modifie son brouillon" on public.cultural_contents;
create policy "Un auteur modifie son brouillon" on public.cultural_contents
  for update to authenticated
  using (author_id = auth.uid() and status in ('brouillon', 'en_attente'))
  with check (author_id = auth.uid() and status in ('brouillon', 'en_attente'));
drop policy if exists "L'administration gere les contenus" on public.cultural_contents;
create policy "L'administration gere les contenus" on public.cultural_contents
  for all to authenticated using (public.culture_moderateur_actif()) with check (public.culture_moderateur_actif());

drop policy if exists "Les medias suivent leur contenu" on public.cultural_media;
create policy "Les medias suivent leur contenu" on public.cultural_media
  for select using (
    exists (
      select 1 from public.cultural_contents c
      where c.id = content_id
        and (c.status = 'publie' or c.author_id = auth.uid() or public.culture_moderateur_actif())
    )
  );
drop policy if exists "L'administration gere les medias" on public.cultural_media;
create policy "L'administration gere les medias" on public.cultural_media
  for all to authenticated using (public.culture_moderateur_actif()) with check (public.culture_moderateur_actif());

drop policy if exists "Les evenements publies sont publics" on public.cultural_events;
create policy "Les evenements publies sont publics" on public.cultural_events
  for select using (
    status = 'publie'
    or organizer_id = auth.uid()
    or public.culture_moderateur_actif()
  );
drop policy if exists "L'administration gere les evenements" on public.cultural_events;
create policy "L'administration gere les evenements" on public.cultural_events
  for all to authenticated using (public.culture_moderateur_actif()) with check (public.culture_moderateur_actif());

-- Un acteur culturel connecté peut proposer un événement : il reste en attente
-- jusqu'à la validation de la modération.
drop policy if exists "Un organisateur propose un evenement" on public.cultural_events;
create policy "Un organisateur propose un evenement" on public.cultural_events
  for insert to authenticated
  with check (organizer_id = auth.uid() and status in ('brouillon', 'en_attente'));

drop policy if exists "Les sources des contenus publies sont publiques" on public.cultural_sources;
create policy "Les sources des contenus publies sont publiques" on public.cultural_sources
  for select using (
    exists (
      select 1 from public.cultural_contents c
      where c.id = content_id
        and (c.status = 'publie' or c.author_id = auth.uid() or public.culture_moderateur_actif())
    )
  );
drop policy if exists "L'administration gere les sources" on public.cultural_sources;
create policy "L'administration gere les sources" on public.cultural_sources
  for all to authenticated using (public.culture_moderateur_actif()) with check (public.culture_moderateur_actif());

-- Un contributeur peut joindre les sources de sa propre fiche tant qu'elle
-- n'est pas publiée ; il ne peut pas modifier les sources après validation.
drop policy if exists "Un auteur ajoute les sources de sa contribution" on public.cultural_sources;
create policy "Un auteur ajoute les sources de sa contribution" on public.cultural_sources
  for insert to authenticated
  with check (
    exists (
      select 1 from public.cultural_contents c
      where c.id = content_id
        and c.author_id = auth.uid()
        and c.status in ('brouillon', 'en_attente')
    )
  );

grant select on public.cultural_categories, public.cultural_contents,
  public.cultural_media, public.cultural_events, public.cultural_sources
  to anon, authenticated;
grant insert, update, delete on public.cultural_contents to authenticated;
grant select, insert, update, delete on public.cultural_media, public.cultural_sources,
  public.cultural_events, public.cultural_categories to authenticated;
grant all on public.cultural_categories, public.cultural_contents, public.cultural_media,
  public.cultural_events, public.cultural_sources to service_role;

-- Catégories de départ (idempotent, aucune donnée inventée).
insert into public.cultural_categories (name, slug, description, ordre)
values
  ('Traditions et coutumes', 'traditions', 'Pratiques, récits et organisations sociales des communautés de Casamance.', 10),
  ('Danses et musiques', 'danses-musiques', 'Rythmes, instruments, chants et expressions chorégraphiques.', 20),
  ('Langues locales', 'langues', 'Langues et variétés parlées en Casamance.', 30),
  ('Cérémonies et événements', 'ceremonies', 'Cérémonies, fêtes et rendez-vous culturels ouverts au public.', 40),
  ('Patrimoine et histoire', 'patrimoine', 'Sites, architectures et mémoire du territoire.', 50),
  ('Artisanat et savoir-faire', 'artisanat', 'Gestes, matières et transmission des métiers.', 60),
  ('Gastronomie', 'gastronomie', 'Plats, produits et traditions culinaires.', 70),
  ('Galerie culturelle', 'galerie', 'Photographies, vidéos et témoignages.', 80)
on conflict (slug) do nothing;

-- =====================================================================
-- 4. STOCKAGE
-- =====================================================================

-- Pièces jointes de la messagerie : bucket privé, chemin
-- <conversation_id>/<fichier>. Lecture réservée aux participants.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'messagerie', 'messagerie', false, 26214400,
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'application/pdf',
    'audio/mpeg', 'audio/mp4', 'audio/webm', 'audio/ogg'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Les participants lisent les pieces jointes" on storage.objects;
create policy "Les participants lisent les pieces jointes" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'messagerie'
    and public.est_participant_texte((storage.foldername(name))[1])
  );

drop policy if exists "Les participants deposent une piece jointe" on storage.objects;
create policy "Les participants deposent une piece jointe" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'messagerie'
    and public.est_participant_texte((storage.foldername(name))[1])
  );

drop policy if exists "Les participants suppriment leur piece jointe" on storage.objects;
create policy "Les participants suppriment leur piece jointe" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'messagerie'
    and public.est_participant_texte((storage.foldername(name))[1])
    and owner = auth.uid()
  );

-- Médias Culture : bucket public en lecture, écriture réservée à l'administration.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'culture', 'culture', true, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = true,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Les medias culture sont lisibles" on storage.objects;
create policy "Les medias culture sont lisibles" on storage.objects
  for select using (bucket_id = 'culture');

drop policy if exists "L'administration depose les medias culture" on storage.objects;
create policy "L'administration depose les medias culture" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'culture' and public.culture_moderateur_actif());

drop policy if exists "L'administration supprime les medias culture" on storage.objects;
create policy "L'administration supprime les medias culture" on storage.objects
  for delete to authenticated
  using (bucket_id = 'culture' and public.culture_moderateur_actif());

-- =====================================================================
-- 5. TEMPS RÉEL
-- =====================================================================

do $$ begin
  alter publication supabase_realtime add table public.messages;
exception when duplicate_object or undefined_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.notifications;
exception when duplicate_object or undefined_object then null; end $$;

do $$ begin
  alter publication supabase_realtime add table public.conversations;
exception when duplicate_object or undefined_object then null; end $$;

-- Contrôle final -----------------------------------------------------------
select
  (select count(*) from public.conversations) as conversations,
  (select count(*) from public.cultural_categories) as categories_culture,
  (select count(*) from public.cultural_contents) as contenus_culture,
  (select count(*) from public.cultural_events) as evenements_culture;
