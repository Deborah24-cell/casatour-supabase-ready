# CasaTour — suivi Supabase

## Authentification Supabase
- [ ] Quand `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` sont configurées, un visiteur peut créer un compte avec son e-mail ou son téléphone et un mot de passe d’au moins 12 caractères.
- [ ] Quand un compte existe, un visiteur peut se connecter avec son e-mail ou son téléphone et son mot de passe.
- [ ] Après inscription, l’interface indique si une confirmation e-mail est nécessaire et ne prétend pas que la session est déjà active.
- [ ] Une erreur d’authentification est affichée sans révéler de détail sensible.
- [ ] La déconnexion Supabase est réellement exécutée depuis les espaces privés.
- [ ] Quand Supabase n’est pas configuré, l’interface affiche une explication exploitable au lieu d’échouer silencieusement.

## Protection des espaces privés
- [ ] Un visiteur non connecté qui ouvre `/tableau-de-bord` ou `/admin` est redirigé vers `/connexion` avec une destination de retour.
- [ ] Un utilisateur connecté sans rôle administrateur ne peut pas afficher `/admin` et reçoit une réponse d’accès refusé.
- [ ] Le contrôle d’accès est effectué côté serveur et ne repose pas uniquement sur le masquage d’un lien côté client.
- [ ] Le middleware rafraîchit correctement les cookies de session Supabase.

## Base de données
- [ ] `supabase/schema.sql` crée le profil lié à `auth.users`, les rôles et les politiques RLS de base.
- [ ] Le schéma ne contient aucune clé ou donnée d’environnement sensible.
- [ ] Les variables requises sont documentées dans `.env.example` et le README.

## Qualité et livraison
- [ ] `npm run lint` passe.
- [ ] `npm run build` passe après une installation propre avec `npm ci`.
- [ ] L’archive de livraison exclut `node_modules`, `.next` et les fichiers temporaires.