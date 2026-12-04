# Audit — messagerie, notifications et rubrique Culture

Date : 4 décembre 2026. Périmètre : dépôt `casatour-supabase-ready`, branche `main`.

## 1. Ce qui existait déjà

| Domaine | Existant | Limite constatée |
| --- | --- | --- |
| Messagerie | Table `messages` (migration `0003`) avec `expediteur_id`, `destinataire_id`, `demande_id` **ou** `commande_id`, `lu`, `created_at`. Fonctions `messages_du_fil`, `envoyer_message`. | Uniquement des fils rattachés à une réservation ou une commande. Aucune conversation libre entre deux comptes, pas de pièces jointes, pas de temps réel, pas de blocage, pas de signalement. |
| Notifications | Table `notifications` (`0002`) : `type`, `titre`, `contenu`, `lien`, `lu`. Déclencheurs sur réservations, commandes et messages. Composant `NotificationsList` et panneau dans les espaces. | Pas de catégorie, pas de préférences, pas de page dédiée, pas de cloche permanente, pas d’abonnement temps réel. Les messages créent une notification par envoi. |
| Culture | Aucune table ni route. Contenus éditoriaux dispersés (`content.ts`, `data.ts`) et galerie photo existante. | Rubrique absente du menu et de la base. |

## 2. Architecture conservée

- Next.js 15 (App Router), React 19, Tailwind 4, `@supabase/ssr`.
- Client navigateur `src/lib/supabase/browser.ts`, client serveur `src/lib/supabase/server.ts`.
- Middleware protégeant toutes les pages sauf accueil, connexion, inscription, mot de passe, legal, aide, contact. **`/culture` a été ajoutée aux routes publiques** ; `/messagerie`, `/notifications` et `/admin/culture` restent privées.
- Palette et composants existants réutilisés (`btn`, `field`, `card`, `eyebrow`, `container-x`, `EspaceConsole`, `AdminShell`). Aucune nouvelle identité graphique.

## 3. Décisions de conception

1. **Ne pas dupliquer les utilisateurs.** Toutes les conversations et notifications référencent `auth.users` / `profiles`. L’annuaire de contact est une fonction `security definer` qui ne projette que des champs publics.
2. **Étendre `messages` au lieu de créer une seconde table.** `conversation_id` est ajouté ; la contrainte devient « exactement une cible parmi conversation, demande, commande ». Les anciens fils restent lisibles.
3. **Écritures contrôlées par des fonctions serveur.** Aucun `INSERT` direct sur `messages`, `conversations`, `conversation_participants` ou `user_blocks` : les RPC vérifient la participation, le blocage, la longueur et un débit maximal (30 messages/minute).
4. **Statuts français conservés** pour les dossiers professionnels ; les nouveaux statuts Culture sont en texte contraint (`brouillon`, `en_attente`, `publie`, `archive`).
5. **Notifications regroupées.** Une seule notification non lue par conversation, actualisée pendant 15 minutes, au lieu d’une alerte par message. Les décisions administratives et culturelles produisent aussi des notifications ; les préférences filtrent l’affichage in-app, tandis que sécurité et administration restent toujours actives.
6. **Contenus Culture éditoriaux prudents + base.** Les repères (communautés, langues, patrimoine, savoir-faire) sont des textes de présentation qui signalent les différences internes et les restrictions. Les fiches, événements, médias et sources vivent dans les tables `cultural_*` et sont publiés après validation.
7. **Aucune donnée inventée présentée comme réelle.** Aucun faux événement, aucun faux message, aucun faux compte. Les écrans vides expliquent quoi faire.

## 4. Tables ajoutées (migration `0014`)

- `conversations`, `conversation_participants`, `message_attachments`, `user_blocks`, `message_reports`.
- Colonnes ajoutées : `messages.conversation_id`, `message_type`, `attachment_url`, `updated_at`, `deleted_at` ; `notifications.categorie`, `target_url`, `read_at`, `data` ; `profiles.derniere_connexion`, `contact_autorise`.
- `notification_preferences` (une ligne par utilisateur et catégorie, canaux application / e-mail / push).
- `cultural_categories`, `cultural_contents`, `cultural_media`, `cultural_events`, `cultural_sources`.
- Buckets privés/publics : `messagerie` (privé, 25 Mo), `culture` (public en lecture, écriture administration).

## 5. Règles RLS principales

- Un utilisateur ne lit que les conversations auxquelles il participe (`est_participant`), et les messages correspondants. Les administrateurs ne disposent pas d’un accès global aux conversations privées. Les signalements restent visibles par leur auteur et l’administration.
- Les notifications sont strictement privées (`auth.uid() = user_id`), y compris pour la suppression.
- Les préférences ne sont modifiables que par leur propriétaire.
- Les contenus Culture publiés sont lisibles par `anon` et `authenticated` ; brouillons et contributions ne sont visibles que par leur auteur ou la modération.
- Les pièces jointes de la messagerie sont dans un bucket privé ; les URL signées expirent après une heure.
- Un blocage empêche l’envoi dans les deux sens.

## 6. Fonctionnalités livrées

- `/messagerie` : trois zones desktop (liste, conversation, informations), navigation mobile liste ↔ conversation, recherche, filtres (récentes, non lues, épinglées, archivées), épinglage, sourdine, archivage, retrait, envoi texte, pièces jointes (image, PDF, audio), réponse, modification (15 min), suppression, copie, signalement, blocage, accusés de lecture, indicateur de saisie (broadcast), présence approximative (`derniere_connexion`), deep link `?conversation=<id>`.
- Cloche de navigation : compteur non lus, panneau des 8 dernières, mise à jour temps réel, lien vers `/notifications`.
- `/notifications` : filtres lu/non lu et catégorie, marquage unitaire ou global, suppression, accès à la ressource, onglet préférences (application / e-mail / push).
- `/culture` : bannière, ancres, fiches publiées filtrables, traditions, musiques, langues, patrimoine, artisanat, passerelle gastronomie, galerie, agenda filtrable, sources et méthode.
- `/culture/contribuer` : proposition d’une fiche ou d’un événement par un compte connecté, enregistrée en `en_attente` avec ses sources, puis validée dans `/admin/culture`.
- `/culture/[slug]` et `/culture/evenements/[slug]` : fiches détaillées avec médias et sources.
- `/admin/culture` : création et gestion de fiches, événements, catégories, sources/médias à la création, validation des contributions, changements de statut, suppression.

## 7. Limites assumées et travail restant

1. **Migration non exécutée en production.** Aucun accès au projet Supabase distant n’est disponible depuis cet environnement. Tant que `0014` n’est pas lancée, les pages affichent un message explicite ; rien n’est simulé.
2. **Notifications e-mail et push.** Les préférences sont enregistrées, mais aucun fournisseur d’e-mail/push n’est configuré pour ces nouveaux événements. Les notifications in-app et le temps réel fonctionnent via Supabase.
3. **Fiches de démonstration non reliées à un compte.** Les profils `/guides/[slug]` proposent maintenant une prise de contact directe lorsque leur slug correspond à un `prestataires.profile_id` actif. Sinon, ils ouvrent l’annuaire de la messagerie et indiquent clairement que le profil de démonstration n’est pas lié à un compte.
4. **Upload des médias Culture.** L’administration saisit une URL d’image ou un chemin local ; le bucket `culture` est prêt pour un futur formulaire d’upload direct.
5. **Conversations de groupe.** Le schéma `conversations.conversation_type` prévoit `groupe`, mais l’interface de la première version reste en privé à deux.
6. **Vérification.** Aucun build n’a été exécuté contre un projet Supabase réel. Les tests fonctionnels multi-comptes (isolation, blocage, temps réel) restent à faire après exécution de la migration.

## 8. Contrôles après exécution de la migration

```sql
select unnest(enum_range(null::public.application_status));
select table_name from information_schema.tables
 where table_schema = 'public'
   and table_name in ('conversations','conversation_participants','message_attachments',
                      'user_blocks','message_reports','notification_preferences',
                      'cultural_categories','cultural_contents','cultural_media',
                      'cultural_events','cultural_sources');
select count(*) from public.cultural_categories;
```

Puis, avec deux comptes de test : démarrer une conversation, envoyer un message, vérifier la cloche, marquer comme lu, bloquer, signaler, publier un contenu Culture depuis `/admin/culture`.
