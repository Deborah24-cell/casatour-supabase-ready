-- =====================================================================
-- CasaTour — 0005 : durcissement des fonctions de trigger
-- À exécuter dans Supabase → SQL Editor → Run.
-- Idempotent : peut être relancé sans erreur.
--
-- Ces fonctions renvoient « trigger » : elles ne sont jamais exposées par
-- PostgREST et ne sont appelées que par les triggers. On retire donc
-- EXECUTE à PUBLIC (droit par défaut de PostgreSQL), à anon et à
-- authenticated, en ne laissant que le propriétaire et service_role.
--
-- Aucun trigger ne perd son fonctionnement : un trigger n'exige pas de
-- privilège EXECUTE sur la fonction qu'il appelle.
-- =====================================================================

do $$
declare
  noms text[] := array[
    'public.handle_new_user()',
    'public.creer_fiche_prestataire()',
    'public.proteger_role_profil()',
    'public.promouvoir_professionnel()',
    'public.notifier_nouvelle_demande()',
    'public.notifier_reponse_demande()',
    'public.notifier_nouvelle_commande()',
    'public.notifier_decision_commande()',
    'public.notifier_message()',
    'public.set_updated_at()'
  ];
  nom text;
  oid_proc oid;
  acl_avant text;
  acl_apres text;
begin
  foreach nom in array noms loop
    oid_proc := to_regprocedure(nom);

    if oid_proc is null then
      raise notice 'Absente, ignorée : %', nom;
      continue;
    end if;

    select coalesce(p.proacl::text, '(défaut : EXECUTE à PUBLIC)')
      into acl_avant
    from pg_proc p
    where p.oid = oid_proc;

    execute format('revoke all on function %s from public, anon, authenticated', nom);
    execute format('grant execute on function %s to service_role', nom);

    select p.proacl::text into acl_apres
    from pg_proc p
    where p.oid = oid_proc;

    raise notice '% : % -> %', nom, acl_avant, acl_apres;
  end loop;
end $$;

-- Contrôle : les fonctions de trigger ne doivent plus être accessibles
-- à anon ni à authenticated (colonnes à false).
select
  p.proname as fonction,
  pg_get_function_result(p.oid) as retour,
  has_function_privilege('anon', p.oid, 'EXECUTE') as anon_execute,
  has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated_execute,
  has_function_privilege('service_role', p.oid, 'EXECUTE') as service_role_execute,
  p.proacl::text as acl
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.prorettype = 'pg_catalog.trigger'::regtype
order by 1;
