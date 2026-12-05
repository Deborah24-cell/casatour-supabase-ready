# KasaConnect

KasaConnect est une plateforme touristique consacrée à la Casamance : destinations, professionnels locaux, activités, artisanat et communauté.

## Installation

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Renseignez `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` dans `.env.local` avec les valeurs de **Project Settings > API** dans Supabase. Ces deux variables sont publiques par conception (clé publishable), mais aucun fichier d’environnement ne doit être versionné.

Pour activer la carte interactive, renseignez aussi `NEXT_PUBLIC_MAPBOX_TOKEN` dans `.env.local` avec un jeton public Mapbox autorisant la lecture des styles et des polices. Sans ce jeton, la page `/carte` affiche un message de configuration. Après toute modification de `.env.local`, redémarrez `npm run dev`.

Exécutez ensuite les scripts SQL dans cet ordre, depuis **Supabase > SQL Editor** :

1. `supabase/schema.sql` — tables de base, profils, réservations, candidatures, rôles et stockage ;
2. `supabase/migrations/0002_interconnexion.sql` — prestataires, rattachement des demandes et notifications ;
3. `supabase/migrations/0003_commandes_et_messages.sql` — commandes artisanales et messagerie ;
4. `supabase/migrations/0004_newsletter.sql` — inscriptions à la newsletter ;
5. `supabase/migrations/0005_durcissement_fonctions_trigger.sql` — renforcement des fonctions et triggers ;
6. `supabase/migrations/0006_contact_messages.sql` — messages envoyés depuis le centre d’aide et la page contact ;
7. `supabase/migrations/0007_pilotage_avis.sql` — commissions, journal d’activité et avis liés aux commandes/réservations.
8. `supabase/migrations/0008_comptes_et_permissions.sql` — comptes, permissions et décisions professionnelles ;
9. `supabase/migrations/0009_publications_et_reels.sql` — publications et reels de la communauté ;
10. `supabase/migrations/0010_justificatifs_candidatures.sql` — justificatifs privés des candidatures ;
11. `supabase/migrations/0011_categories_et_pieces_professionnels.sql` — catégories professionnelles, statut des pièces et suivi administratif ;
12. `supabase/migrations/0012_durcissement_fiche_prestataire.sql` — restriction de la création de fiche prestataire aux candidatures acceptées.
13. `supabase/migrations/0013_reels_prives_et_moderation_medias.sql` — bucket Reels privé (URL signées), nettoyage et modération des médias.
14. `supabase/migrations/0014_messagerie_notifications_culture.sql` — conversations privées, pièces jointes, blocage, préférences de notification et tables Culture.
15. `supabase/migrations/0015_catalogue_offres.sql` — catalogue d’offres administrable pour les réservations.

Chaque script est idempotent et peut être relancé. Pour un nouveau projet, il faut donc exécuter tous ces fichiers, pas seulement `schema.sql`.

## Authentification

L’authentification par e-mail utilise Supabase Auth. Le fournisseur Phone est désactivé sur le projet : le formulaire ne propose donc que l’adresse e-mail. Dans Supabase :

- activez le fournisseur Email (Phone/SMS pourra être ajouté plus tard avec un fournisseur SMS) ;
- ajoutez l’URL de redirection `http://localhost:3000/auth/callback` (et l’URL de production `/auth/callback`) dans **Authentication > URL Configuration**.

Après création du premier compte, promouvez explicitement l’utilisateur dans le SQL Editor :

```sql
update public.profiles set role = 'administrateur' where id = '<UUID_UTILISATEUR>';
```

Pour un modérateur :

```sql
update public.profiles set role = 'moderateur' where id = '<UUID_UTILISATEUR>';
```

Le rôle ne peut pas être modifié depuis le navigateur par un compte non administrateur : un trigger et les privilèges de colonnes le bloquent.

Le schéma accorde également les droits `SELECT` / `INSERT` / `UPDATE` aux rôles `authenticated` et `service_role` sur `profiles`, `reservation_requests` et `professional_applications`. Sans ces droits, PostgREST refuse la requête avant même d’évaluer les politiques RLS ; les politiques restent la seule barrière d’accès aux lignes.

Après une connexion ou une confirmation d’e-mail, le chemin interne demandé est conservé. Un visiteur qui ouvre `/reservation?offre=cap-skirring` revient donc sur cette offre après authentification.

## Espaces par rôle

Le rôle est lu dans `public.profiles.role`. `/tableau-de-bord` redirige automatiquement chaque compte vers son espace :

- **Voyageur** → `/espace/voyageur` : profil et demandes de réservation personnelles.
- **Professionnel** → `/espace/professionnel` : candidature, statut du dossier et informations du compte. Une candidature acceptée par l’administration fait passer automatiquement un compte `voyageur` au rôle `professionnel`.
- **Modérateur** → `/espace/moderateur` : consultation en lecture seule des candidatures professionnelles. La page appelle la fonction `public.candidatures_moderation()`, qui ne retourne que le métier, le nom, la ville, l’expérience, le statut et la date : l’e-mail et le téléphone ne sont jamais transmis. La modification des statuts reste réservée aux administrateurs.
- **Administrateur** → `/admin` : réservations, candidatures, modération, commissions et journal.

Tous ces espaces sont protégés par le middleware (`/espace`, `/admin`, `/tableau-de-bord`, `/reservation`). Un visiteur non connecté est redirigé vers `/connexion?redirect=…` avec conservation du chemin et de la recherche.

Les politiques RLS limitent chaque utilisateur à ses propres réservations, candidatures et profil ; les administrateurs voient les demandes. Les modérateurs n’ont **aucun accès direct** à la table `professional_applications` : ils lisent les dossiers par la fonction `security definer` `public.candidatures_moderation()`, qui vérifie `public.is_moderator()` et ne projette que les colonnes non sensibles. Une requête PostgREST directe sur `email` ou `telephone` ne retourne donc aucune ligne pour un modérateur.

## Assistant IA

L’assistant (`/assistant`) appelle une API compatible OpenAI depuis le serveur : la clé reste côté serveur et n’est jamais exposée au navigateur.

1. Créez une clé **Groq** sur [console.groq.com/keys](https://console.groq.com/keys) (palier gratuit).
2. Renseignez `.env.local` :

```env
OPENAI_API_KEY=votre-cle
OPENAI_BASE_URL=https://api.groq.com/openai/v1
OPENAI_MODEL=openai/gpt-oss-120b
```

3. Redémarrez le serveur (`npm run dev`).

Groq dispose d’un palier gratuit. Les modèles ouverts à votre compte varient : vérifiez la liste avec `GET {OPENAI_BASE_URL}/models`. D’autres fournisseurs compatibles OpenAI fonctionnent aussi :

- **Groq** : clé sur [console.groq.com/keys](https://console.groq.com/keys), base `https://api.groq.com/openai/v1`, modèle `openai/gpt-oss-120b` (ou un autre modèle listé par votre compte) ;
- **Google Gemini** : clé sur [aistudio.google.com/apikey](https://aistudio.google.com/apikey), base `https://generativelanguage.googleapis.com/v1beta/openai/`, modèle `gemini-2.5-flash` ;
- **OpenRouter** : base `https://openrouter.ai/api/v1`, avec les modèles suffixés `:free` ;
- **Ollama** en local : base `http://127.0.0.1:11434/v1`, clé factice `ollama`, aucun coût mais installation et ressources locales.

Les paliers gratuits ont des limites de débit et peuvent utiliser les données pour l’entraînement : ne leur envoyez pas de données sensibles. Pour l’API OpenAI officielle, remplacez `OPENAI_BASE_URL` par `https://api.openai.com/v1`.

Sans clé, la page et le widget affichent « Configuration requise » et un bandeau explicatif ; toute question reçoit une réponse d’erreur (HTTP 503). Ajoutez la clé dans `.env.local`, puis redémarrez. Ne versionnez jamais `.env.local`.

## Mise à jour (pour les membres de l'équipe)

Pour récupérer la dernière version du site après une modification poussée par un autre membre :

```bash
git fetch origin
git checkout main
git pull origin main
rm -rf .next
npm ci
npm run dev
```

Puis dans le navigateur : `Ctrl+F5` (ou vider le cache) pour forcer le rechargement du bundle.

> ⚠️ Ne travaillez pas sur la branche `milestone/supabase` (supprimée) : elle contenait un jalon Supabase obsolète. La branche de référence est `main`.

## Commandes

```bash
npm run dev
npm run lint
npm run build
npm run start
```

## Communauté — publications et stories

Les publications du fil sont persistées dans `public.community_posts` et leurs photos/vidéos dans le bucket Storage public `communaute` ; les deux sont créés par `supabase/schema.sql` (réexécutez le fichier, il est idempotent).

- Avec `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`, un utilisateur connecté peut publier du texte, jusqu’à quatre photos et une vidéo : les fichiers sont envoyés dans `communaute/<user_id>/…`, la ligne est insérée dans la table, puis le fil recharge les publications au chargement de la page.
- Le fil `/communaute` et les profils publics sont consultables sans connexion ; publier du contenu persistant nécessite un compte connecté.
- Sans ces variables, le fil reste en mode démonstration et les publications ne survivent pas au rechargement.
- Les stories du fil ouvrent directement le média partagé (image, vidéo ou audio) en plein écran, avec progression et navigation, au lieu de renvoyer vers la publication.

### Publications permanentes et Reels éphémères

Les deux contenus sont **indépendants** et n’apparaissent jamais l’un dans l’autre :

- **Publication** (`community_posts`, bucket `communaute`) : photos et vidéos sans limite de durée, supprimables par l’auteur (avec confirmation et nettoyage Storage) ou par l’administration depuis `/admin#communaute`.
- **Reel** (`community_reels`, bucket `reels`) : `expires_at` est calculé en base à la publication (+ 24 h) et ne peut pas être modifié par le client (`revoke update` + trigger de verrouillage). Le fil n’affiche que les Reels dont `expires_at > now()` ; le compte à rebours est calculé à partir de cette date.

Depuis la migration `0013`, le bucket `reels` est **privé** : les médias sont servis par des URL signées d’une heure, délivrées uniquement tant que le Reel est actif (ou à son auteur et à l’administration). Un Reel expiré n’est donc plus accessible par son URL directe.

Le fil et `/reels` proposent chacun un choix explicite entre « Publication · permanente » et « Reel · 24 h ».

Nettoyage physique : `POST` ou `GET /api/reels/cleanup` supprime les fichiers et les lignes expirés. La tâche est planifiée par `vercel.json` (tous les jours à 03:00) et authentifiée par `Authorization: Bearer $CRON_SECRET`, ce qui exige `SUPABASE_SERVICE_ROLE_KEY` côté serveur. Un administrateur peut aussi la déclencher manuellement depuis sa session.

## Messagerie, notifications et Culture

La migration `0014` ajoute :

- les conversations privées entre deux comptes (`conversations`, `conversation_participants`, `message_attachments`), le blocage (`user_blocks`) et les signalements (`message_reports`) ;
- les catégories, l’accusé de lecture et les préférences de notification (`notification_preferences`) ;
- les tables `cultural_categories`, `cultural_contents`, `cultural_media`, `cultural_events` et `cultural_sources`.

Pages concernées : `/messagerie`, `/notifications`, `/culture`, `/culture/contribuer`, `/culture/[slug]`, `/culture/evenements/[slug]` et `/admin/culture`. Une contribution est enregistrée en attente et n’est publiée qu’après validation dans `/admin/culture`. La rubrique Culture est publique ; la messagerie, les notifications et l’administration demandent une session. L’administration Culture accepte les rôles `administrateur` et `moderateur`.

Après exécution de la migration :

- le bucket privé `messagerie` autorise images, PDF et audio (25 Mo) ; les URL signées expirent après une heure ;
- le bucket public `culture` reçoit les visuels de la rubrique ;
- les tables `messages`, `notifications` et `conversations` rejoignent la publication `supabase_realtime`. Si l’ajout échoue car elles y sont déjà, la migration l’ignore.

Les notifications in-app et la messagerie fonctionnent sans service externe. Les notifications par e-mail peuvent être envoyées par Resend si l’utilisateur a activé l’e-mail pour la catégorie concernée. Pour les activer :

1. Créez une clé API Resend et vérifiez le domaine d’expédition dans Resend (par exemple `kasaconnect.com`).
2. Dans les variables d’environnement de l’hébergeur, configurez `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `SUPABASE_SERVICE_ROLE_KEY` et un `NOTIFICATION_WEBHOOK_SECRET` aléatoire. Gardez ces secrets côté serveur ; ne les préfixez pas par `NEXT_PUBLIC_`.
3. Configurez un Database Webhook Supabase sur `public.notifications`, événements **INSERT** et **UPDATE**, méthode **POST**, URL `https://<votre-domaine>/api/webhooks/notification-email`, et ajoutez l’en-tête `x-notification-webhook-secret` avec la même valeur que `NOTIFICATION_WEBHOOK_SECRET`. Le webhook envoie le payload JSON standard.
4. Redéployez l’application, activez l’e-mail dans `/notifications` et vérifiez l’envoi avec un compte de test.

Le webhook n’envoie un e-mail que pour une nouvelle notification ou une notification de message actualisée, si la préférence e-mail de la catégorie est activée. Les canaux **push** restent inactifs tant qu’un fournisseur push n’est pas configuré.

Les boutons de prise de contact s’appuient sur l’annuaire de `/messagerie`, qui ne liste que des comptes réels et joignables (`professionnel`, `moderateur`, `administrateur`, ou voyageur ayant activé `profiles.contact_autorise`). Un voyageur peut régler cette préférence depuis la liste des conversations. Les fiches `/guides/[slug]` ouvrent directement une conversation si le slug est relié à un `prestataires.profile_id` actif ; les fiches de démonstration sans compte associé renvoient à l’annuaire et l’indiquent clairement.

### Vérifications après migration

```sql
select count(*) from public.cultural_categories;
select table_name from information_schema.tables
 where table_schema = 'public' and table_name like 'conversation%';
```

Puis, avec deux comptes : ouvrir `/messagerie`, démarrer une conversation, envoyer un message avec pièce jointe, vérifier la cloche et le marquage lu, puis publier une fiche depuis `/admin/culture` et la consulter sur `/culture`.

## État du jalon

L’authentification, les réservations, les candidatures professionnelles, la promotion automatique en professionnel, les notifications, les commandes artisanales, la messagerie, les messages de contact, les avis, les commissions et le journal admin sont connectés à Supabase lorsque les scripts SQL sont exécutés. Les paiements réels et les signalements de communauté restent à finaliser ; aucun paiement réel n’est traité.
