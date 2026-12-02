# CasaTour — suivi Supabase

Les cases non cochées indiquent le travail restant. Les vérifications en conditions réelles demandent un compte de test Supabase ; aucun compte n’a été créé pour ne pas polluer la base.

## Authentification Supabase
- [x] Inscription par e-mail avec mot de passe d’au moins 12 caractères à l’inscription. Le téléphone n’est plus proposé tant que le fournisseur Phone n’est pas activé.
- [x] Connexion par e-mail avec mot de passe.
- [x] Après inscription, message explicite si une confirmation e-mail est nécessaire ; aucune session n’est annoncée à tort.
- [x] Erreur d’authentification générique, sans détail sensible.
- [x] Déconnexion Supabase depuis les espaces privés et depuis l’en-tête.
- [x] Message visible quand Supabase n’est pas configuré.
- [x] Destination de retour conservée après connexion, avec validation d’un chemin interne.
- [x] La destination est aussi conservée dans le lien de confirmation e-mail.
- [ ] Vérification en conditions réelles : inscription, confirmation, connexion puis déconnexion avec un compte test.

## Protection et espaces par rôle
- [x] Visiteur non connecté sur `/tableau-de-bord`, `/admin`, `/reservation` ou `/espace/*` → redirection vers `/connexion` avec destination de retour (vérifié en HTTP : 307).
- [x] `/tableau-de-bord` redirige vers l’espace correspondant au rôle.
- [x] `/espace/voyageur` : profil et réservations réelles du voyageur.
- [x] `/espace/professionnel` : candidature et statut du dossier professionnel.
- [x] `/espace/moderateur` : candidatures en lecture seule, sans coordonnées personnelles (RPC `candidatures_moderation`).
- [x] `/admin` : administration réservée au rôle `administrateur`.
- [x] Middleware de rafraîchissement des cookies Supabase dans `src/middleware.ts`.
- [x] Compte connecté non administrateur → écran « Accès refusé » sur `/admin`.
- [ ] Vérification en conditions réelles avec un compte de chaque rôle.

## Données et rôles
- [x] `supabase/schema.sql` crée le profil lié à `auth.users`, les rôles et les politiques RLS.
- [x] Un utilisateur ne peut pas s’attribuer un rôle supérieur (trigger + privilèges de colonnes).
- [x] Privilèges API `SELECT` / `INSERT` / `UPDATE` accordés à `authenticated` et `service_role`.
- [x] Le tableau de bord et les espaces lisent les données réelles de l’utilisateur.
- [x] L’administration lit et modifie les réservations et candidatures réelles.
- [x] Une candidature acceptée promeut automatiquement un `voyageur` en `professionnel`.
- [x] Les modérateurs n’ont aucun accès direct à `professional_applications` : la fonction `public.candidatures_moderation()` ne projette ni e-mail ni téléphone.
- [x] Appliquer le schéma mis à jour au projet Supabase distant (migration `casatour_role_spaces`, projet `adtxphclkuyidzuppimp`).
- [x] Connecter les commandes artisanales à `product_orders`, avec suivi côté voyageur et professionnel.
- [x] Connecter les messages liés aux réservations et commandes via la migration `0003`.
- [x] Enregistrer les messages du centre d’aide et de la page contact via la migration `0006`.
- [x] Connecter les avis aux réservations acceptées et aux commandes confirmées/livrées via `reviews`.
- [x] Lire les commissions depuis `commission_settings` dans l’administration.
- [x] Calculer la valeur confirmée à partir des réservations et commandes réelles.
- [x] Enregistrer les modifications de réservations, candidatures et commandes dans `admin_activity`.
- [ ] Connecter les offres à un catalogue Supabase administrable.
- [ ] Ajouter un prestataire de paiement réel après choix du fournisseur et configuration de ses clés côté serveur.
- [ ] Remplacer les derniers blocs de démonstration : commissions, journal admin et certains indicateurs de revenus.

## Qualité et livraison
- [x] `npm run lint` passe.
- [x] `npx tsc --noEmit` passe.
- [x] `npm run build` passe.
- [x] `.env.local` ignoré ; `.env.example` ne contient pas de valeurs réelles.
- [x] Redirection ouverte de `/auth/callback` corrigée.
- [x] Configuration par défaut de l’assistant alignée sur Groq et documentée.
- [ ] Vérifier en conditions réelles les sept scripts SQL sur un projet Supabase de test.
- [ ] Vérifier `npm audit` après mise à jour non majeure des dépendances.
