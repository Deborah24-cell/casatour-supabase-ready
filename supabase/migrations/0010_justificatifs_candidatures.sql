-- KasaConnect — justificatifs privés des candidatures professionnelles
create table if not exists public.professional_application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.professional_applications(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  file_name text not null,
  file_size bigint not null check (file_size > 0 and file_size <= 10485760),
  mime_type text not null check (mime_type in ('application/pdf', 'image/jpeg', 'image/png')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists professional_application_documents_application_idx
  on public.professional_application_documents (application_id, created_at);
create index if not exists professional_application_documents_user_idx
  on public.professional_application_documents (user_id, created_at);

alter table public.professional_application_documents enable row level security;

drop policy if exists "Un candidat voit ses justificatifs" on public.professional_application_documents;
create policy "Un candidat voit ses justificatifs"
  on public.professional_application_documents for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Un candidat ajoute ses justificatifs" on public.professional_application_documents;
create policy "Un candidat ajoute ses justificatifs"
  on public.professional_application_documents for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.professional_applications a
      where a.id = application_id and a.user_id = auth.uid()
    )
  );

drop policy if exists "Un candidat supprime ses justificatifs" on public.professional_application_documents;
create policy "Un candidat supprime ses justificatifs"
  on public.professional_application_documents for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "Un candidat supprime une candidature incomplete" on public.professional_applications;
create policy "Un candidat supprime une candidature incomplete"
  on public.professional_applications for delete to authenticated
  using (user_id = auth.uid() and statut = 'en_attente');

grant delete on public.professional_applications to authenticated;
grant select, insert, delete on public.professional_application_documents to authenticated;
grant all on public.professional_application_documents to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'professional-justificatifs',
  'professional-justificatifs',
  false,
  10485760,
  array['application/pdf', 'image/jpeg', 'image/png']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Les candidats lisent leurs justificatifs" on storage.objects;
create policy "Les candidats lisent leurs justificatifs"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'professional-justificatifs'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

drop policy if exists "Les candidats televersent leurs justificatifs" on storage.objects;
create policy "Les candidats televersent leurs justificatifs"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'professional-justificatifs'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Les candidats suppriment leurs justificatifs" on storage.objects;
create policy "Les candidats suppriment leurs justificatifs"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'professional-justificatifs'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );
