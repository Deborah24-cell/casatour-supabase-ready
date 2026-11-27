# Plan CasaTour — intégration Supabase

## Objectif du jalon
Remplacer la simulation d’authentification par Supabase Auth, préparer les données relationnelles avec Supabase Postgres et protéger les espaces privés CasaTour sans exposer de secrets.

## Architecture retenue
- `@supabase/ssr` + `@supabase/supabase-js` pour partager la session entre navigateur, Server Components et middleware Next.js.
- Client navigateur dans `src/lib/supabase/browser.ts` pour les formulaires interactifs.
- Client serveur dans `src/lib/supabase/server.ts` pour lire l’utilisateur côté serveur avec les cookies.
- `middleware.ts` pour rafraîchir les cookies Supabase et rediriger les visiteurs non connectés des routes privées.
- Vérification du rôle administrateur côté serveur dans `/admin`, à partir de `app_metadata.role` ou de la table `profiles`.
- Schéma SQL versionné dans `supabase/schema.sql`, avec profils, rôles et politiques RLS de base.
- Route `/auth/callback` pour finaliser la vérification e-mail et les redirections Supabase.

## Périmètre fonctionnel
- Connexion e-mail ou téléphone avec mot de passe.
- Inscription avec création de compte et profil utilisateur.
- Déconnexion réelle.
- Message explicite si Supabase n’est pas encore configuré.
- Protection de `/admin` et `/tableau-de-bord`.
- Préservation des écrans de démonstration non encore connectés.

## Design
Style existant conservé : tourisme éditorial premium, palette vert forêt/sable/ocre et typographies Fraunces + Manrope.
- Les messages d’authentification restent courts, chaleureux et explicites.
- Les états d’erreur et de chargement utilisent les composants et couleurs déjà présents.
- Aucune nouvelle illustration décorative n’est nécessaire pour ce jalon.

## Structure principale
- `src/lib/supabase/`: clients Supabase et configuration.
- `src/app/auth/callback/`: échange du code de vérification contre une session.
- `supabase/schema.sql`: tables, trigger de profil et RLS.
- `middleware.ts`: rafraîchissement de session et contrôle d’accès de premier niveau.
- `public/manus-routes.json`: routes page déclarées pour l’environnement web.

## Suite prévue
Après validation de ce jalon : connecter les demandes de réservation et les candidatures professionnelles à Postgres, puis ajouter les rôles métier et les politiques RLS détaillées.