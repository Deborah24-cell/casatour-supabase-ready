-- =====================================================================
-- CasaTour — 0004 : lettre d'information
-- À exécuter dans Supabase → SQL Editor → Run.
-- Idempotent : peut être relancé sans erreur.
-- =====================================================================

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  source text not null default 'pied-de-page',
  created_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists newsletter_subscribers_email_idx
  on public.newsletter_subscribers (lower(email));

alter table public.newsletter_subscribers enable row level security;

-- Un visiteur peut s'inscrire, personne ne peut lire la liste depuis le site.
drop policy if exists "Un visiteur s’inscrit à la lettre" on public.newsletter_subscribers;
create policy "Un visiteur s’inscrit à la lettre" on public.newsletter_subscribers
  for insert to anon, authenticated
  with check (
    char_length(btrim(email)) between 5 and 254
    and email like '%_@_%._%'
  );

grant insert on public.newsletter_subscribers to anon, authenticated;
grant all on public.newsletter_subscribers to service_role;
