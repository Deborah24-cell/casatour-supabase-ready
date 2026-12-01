# Plan CasaTour — intégration Supabase

## Objectif du jalon
Remplacer la simulation d’authentification par Supabase Auth, préparer les données relationnelles avec Supabase Postgres et donner à chaque rôle son espace dédié, sans exposer de secrets.

## Architecture retenue
- `@supabase/ssr` + `@supabase/supabase-js` pour partager la session entre navigateur, Server Components et middleware Next.js.
- Client navigateur dans `src/lib/supabase/browser.ts` pour les formulaires interactifs.
- Client serveur dans `src/lib/supabase/server.ts` pour lire l’utilisateur côté serveur avec les cookies.
- `src/middleware.ts` pour rafraîchir les cookies Supabase et rediriger les visiteurs non connectés des routes privées.
- `src/lib/roles.ts` pour centraliser les rôles et l’espace associé.
- Vérification du rôle administrateur côté serveur dans `/admin`, à partir de `profiles.role` et de la fonction RLS `public.is_admin()`.
- Schéma SQL versionné dans `supabase/schema.sql`, avec profils, rôles, politiques RLS, accès modérateur restreint par RPC et promotion professionnelle.
- Route `/auth/callback` pour finaliser la vérification e-mail et les redirections Supabase.

## Espaces par rôle
- `/tableau-de-bord` : aiguillage vers l’espace du rôle.
- `/espace/voyageur` : profil et réservations personnelles.
- `/espace/professionnel` : candidature et statut du dossier professionnel.
- `/espace/moderateur` : candidatures en lecture seule.
- `/admin` : administration de la plateforme.
- Une candidature professionnelle acceptée promeut automatiquement un compte `voyageur` en `professionnel`.

## Périmètre fonctionnel
- Connexion par e-mail avec mot de passe (le téléphone n’est pas proposé tant que le fournisseur Phone n’est pas activé).
- Inscription avec création de compte et profil utilisateur.
- Déconnexion réelle.
- Message explicite si Supabase n’est pas encore configuré.
- Protection de `/admin`, `/tableau-de-bord`, `/reservation` et `/espace/*`.
- Préservation des écrans de démonstration non encore connectés.

## Design
Style existant conservé : tourisme éditorial premium, palette vert forêt/sable/ocre et typographies Fraunces + Manrope.
- Les messages d’authentification restent courts, chaleureux et explicites.
- Les espaces par rôle reprennent les composants et couleurs déjà présents.
- Aucune nouvelle illustration décorative n’est nécessaire pour ce jalon.

## Structure principale
- `src/lib/supabase/` : clients Supabase et configuration.
- `src/lib/roles.ts` : rôles, libellés et espaces.
- `src/lib/redirect.ts` : validation des chemins de retour internes.
- `src/app/auth/callback/` : échange du code de vérification contre une session.
- `src/app/espace/` : espaces voyageur, professionnel et modérateur.
- `supabase/schema.sql` : tables, trigger de profil, RLS, RPC modérateur sans coordonnées et promotion professionnelle.
- `src/middleware.ts` : rafraîchissement de session et contrôle d’accès de premier niveau.
- `public/manus-routes.json` : routes page déclarées pour l’environnement web.

## Suite prévue
Connecter les commandes, les offres professionnelles, la messagerie, les avis et les paiements, puis ajouter la gestion des rôles et la journalisation des actions administratives.
