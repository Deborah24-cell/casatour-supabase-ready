-- =====================================================================
-- CasaTour — 0006 : messages de contact
-- À exécuter après 0005 dans Supabase > SQL Editor.
-- Idempotent : peut être relancé sans erreur.
-- =====================================================================

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  nom text not null check (char_length(trim(nom)) between 2 and 120),
  email text not null check (char_length(trim(email)) between 5 and 254),
  sujet text not null default 'Autre demande',
  message text not null check (char_length(trim(message)) between 5 and 4000),
  consentement boolean not null default false check (consentement = true),
  statut text not null default 'nouveau' check (statut in ('nouveau', 'en_cours', 'traite', 'archive')),
  created_at timestamptz not null default timezone('utc', now()),
  traite_le timestamptz
);

create index if not exists contact_messages_created_idx
  on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

drop policy if exists "Tout visiteur peut envoyer un contact" on public.contact_messages;
create policy "Tout visiteur peut envoyer un contact" on public.contact_messages
  for insert to anon, authenticated
  with check (consentement = true);

drop policy if exists "Les administrateurs lisent les contacts" on public.contact_messages;
create policy "Les administrateurs lisent les contacts" on public.contact_messages
  for select to authenticated using (public.is_admin());

grant insert on public.contact_messages to anon, authenticated;
grant select, update on public.contact_messages to authenticated;
grant all on public.contact_messages to service_role;
