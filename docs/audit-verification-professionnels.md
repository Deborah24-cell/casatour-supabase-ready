# Audit — vérification des professionnels et pièces justificatives

État des lieux du dépôt `casatour-supabase-ready` (KasaConnect) au 4 décembre 2026, suivi de
l'architecture cible. **Aucune modification de code n'est incluse dans ce document** : c'est la
restitution de l'étape 1 du cahier des charges (audit) et la proposition de l'étape 2 (conception),
à valider avant implémentation.

Périmètre : guides touristiques, artisans, gérants d'hôtel, gérants de campement, gérants
d'auberge. **La catégorie « gérant de restaurant » est exclue** et n'apparaît nulle part.

## 1. Socle technique constaté

| Élément | Constat |
|---|---|
| Framework | Next.js 15.5 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Backend | Supabase : Auth, Postgres avec RLS, Storage |
| Clients | `src/lib/supabase/browser.ts`, `server.ts`, `config.ts` (`@supabase/ssr`) |
| Middleware | `src/middleware.ts` : liste blanche de routes publiques, tout le reste redirige vers `/connexion?redirect=…` |
| Rôles | `src/lib/roles.ts` : `voyageur`, `professionnel`, `moderateur`, `administrateur` + permissions granulaires (`candidatures_examiner`, `candidatures_decider`, …) |
| Journal | `public.admin_activity` (migration `0007`) + `public.journaliser_decision_pro()` (`0008`) |
| Notifications | `public.notifications` (migration `0002`) |
| E-mails | `src/lib/resend.ts` + `src/app/api/emails/route.ts` (types `candidature_pro`, `statut_demande`) |

Le socle est sain : l'authentification, les rôles, la journalisation et les notifications existent
déjà. Le travail consiste à **compléter**, pas à reconstruire.

## 2. Ce qui existe déjà pour les professionnels

### 2.1 Base de données

- `public.professional_applications` (`schema.sql`) : `user_id`, `metier` (**texte libre**), `nom`,
  `ville`, `email`, `telephone`, `experience`, `statut`, horodatages. Pas de prénom, pas de
  catégorie normalisée, pas de NINEA, pas de motif de rejet.
- `public.professional_application_documents` (`migrations/0010`) : `application_id`, `user_id`,
  `storage_path`, `file_name`, `file_size` (≤ 10 Mio), `mime_type` (PDF/JPEG/PNG uniquement),
  `created_at`. **Aucune notion de type de document, de statut, de motif de refus ni de version.**
- Enum `application_status` : `en_attente`, `acceptee`, `refusee`, `complement`.
- `is_admin()`, `is_moderator()`, `candidatures_moderation()` (vue modérateur sans e-mail ni
  téléphone), trigger de promotion `voyageur → professionnel` sur `statut = 'acceptee'`,
  trigger de protection du rôle, RLS complètes sur les deux tables.

### 2.2 Stockage

- Bucket **privé** `professional-justificatifs`, `public = false`, 10 Mio, MIME limités
  (PDF, JPEG, PNG) — conforme au besoin.
- Chemin d'upload : `{user_id}/{application_id}/{uuid}-{nom-fichier}`.
- Policies `storage.objects` : lecture/insertion/suppression si
  `(storage.foldername(name))[1] = auth.uid()` ou `is_admin()`. Un candidat peut donc **supprimer**
  ses pièces, ce qui contredit la conservation de l'historique demandée.
- Aucune lecture publique : conforme.

### 2.3 Formulaire (`src/components/pro-form.tsx`, page `/pro`)

- 3 métiers seulement : « Guide touristique », « Établissement touristique », « Artisanat ».
- Documents affichés **en texte libre** (`justificatifs` : listes de libellés), pas de type
  technique : impossible de savoir ensuite quelle pièce correspond à quelle exigence.
- Un seul dépôt multiple, 6 fichiers maximum, sans rangement par type ; pas d'aperçu, pas de
  remplacement, pas de récapitulatif, pas de blocage par document obligatoire.
- À la soumission : insertion du dossier, upload des fichiers, insertion des métadonnées, e-mail
  `candidature_pro`. En cas d'erreur, les fichiers et le dossier sont nettoyés (correct).
- Après envoi : le dossier reste `en_attente`, mais aucun parcours pour **remplacer** une pièce.

### 2.4 Administration (`src/app/admin/page.tsx`, `components/admin-applications.tsx`)

- Tableau des candidatures avec contact, date, statut et bouton « Voir les pièces » (URL signée
  de 300 s, générée côté navigateur admin).
- Trois actions : Valider / Complément / Refuser, **sur le dossier entier**.
- Pas de filtre par catégorie, pas de recherche, pas de commentaire, pas de motif obligatoire,
  pas de validation **document par document**, pas d'historique consultable des décisions
  (le journal `admin_activity` est écrit mais non exposé dans cette vue).

### 2.5 Espace professionnel (`src/app/espace/professionnel/page.tsx`)

- Affiche les dossiers et leurs statuts (`en_attente`, `acceptee`, `refusee`, `complement`).
- **Aucune rubrique « Mes justificatifs »**, aucune liste des pièces déposées, aucun motif de
  refus, aucun suivi par document.

## 3. Écarts par rapport au cahier des charges

| Exigence | État | Écart |
|---|---|---|
| 5 catégories professionnelles | 3 métiers en texte libre, « Établissement touristique » global | Catégories non normalisées, hôtel/campement/auberge confondus |
| Documents obligatoires par catégorie | Listes de libellés dans le composant | Aucune règle exécutable côté serveur |
| Justificatif alternatif artisan (carte pro **ou** attestation Chambre de métiers) | Inexistant | À créer |
| NINEA, téléphone | Téléphone présent, NINEA absent | Colonne à ajouter |
| Statut par document (5 états) | Inexistant | Table à compléter |
| Refus d'un document avec motif obligatoire | Inexistant | À créer |
| Remplacer une pièce sans refaire l'inscription | Inexistant | À créer (versions) |
| Statuts dossier `under_review` / `suspended` | Absents (4 statuts) | Enum à étendre |
| Rubrique « Mes justificatifs » | Inexistant | Page à créer |
| Validation document par document en admin | Inexistant | Interface à créer |
| Journalisation des consultations de pièces | Partielle (décisions seulement) | À compléter |
| Restrictions d'accès selon statut | Promotion à l'acceptation seulement | Gating à définir avec les modules commerciaux |

## 4. Architecture cible (alignée sur l'existant)

Principes : pas de nouvelle table de profils, pas de doublon de bucket, pas de renommage des
statuts existants (le reste du code lit `en_attente`, `acceptee`, `refusee`, `complement`).

### 4.1 Catégories

Nouvel enum `public.professional_category` :
`guide_touristique`, `artisan`, `gerant_hotel`, `gerant_campement`, `gerant_auberge`.

Colonne `professional_applications.categorie` (nullable pour l'existant), la colonne `metier`
restant alimentée pour compatibilité avec `src/lib/roles.ts` (`statutProDepuisMetier`).
Une source de vérité TypeScript unique (`src/lib/professionnel/categories.ts`) alimente le
formulaire, la validation et l'admin.

### 4.2 Exigences par catégorie

`src/lib/professionnel/exigences.ts` — un tableau par catégorie, consommé côté client **et**
côté serveur pour refuser une soumission incomplète :

| Catégorie | Obligatoire | Complémentaire |
|---|---|---|
| `guide_touristique` | carte pro de guide, CNI | téléphone, NINEA |
| `artisan` | **carte pro d'artisan OU attestation Chambre de métiers** (au moins une), CNI | téléphone, NINEA |
| `gerant_hotel` | attestation de fonction de gérant, agrément touristique de l'établissement, CNI | téléphone, NINEA |
| `gerant_campement` | attestation de fonction, autorisation d'exploitation, CNI | téléphone, NINEA |
| `gerant_auberge` | attestation de fonction, agrément touristique *si applicable*, CNI | téléphone, NINEA |

Cas « agrément non applicable » (auberge) : cases `agrement_non_applicable` (booléen) +
`agrement_non_applicable_motif` (texte) sur le dossier ; le dossier part alors en vérification
administrative avec une mention explicite, sans bloquer la soumission.

### 4.3 Documents

Colonnes à ajouter à `professional_application_documents` :

- `type` (slot d'exigence, ex. `cni`, `carte_pro_guide`, `justif_pro_artisan`, `agrement`)
- `statut` (`non_fourni`, `en_attente`, `conforme`, `non_conforme`, `a_remplacer`)
- `motif_refus` (obligatoire si `non_conforme` — contrainte `CHECK`)
- `version` (int, défaut 1) et `supersedes_id` (auto-référence) pour conserver l'historique
- `reviewed_at`, `reviewed_by`

Un remplacement **insère** une nouvelle version : l'ancienne passe en `a_remplacer` et n'est
jamais supprimée. La policy de `DELETE` candidat est retirée au profit de cette mécanique.

### 4.4 Statuts du dossier

Ajouts à l'enum `application_status` : `en_cours` (équivalent `under_review`) et `suspendu`.
Transitions contrôlées côté serveur :
`en_attente → en_cours → acceptee | refusee | complement`, `complement → en_cours`,
`acceptee ↔ suspendu`.

### 4.5 Écrans à créer

- `/pro` : formulaire en étapes, documents dynamiques par catégorie, aperçu image/PDF,
  remplacement avant envoi, récapitulatif, blocage si obligatoire manquant.
- `/espace/professionnel/justificatifs` : « Mes justificatifs » (statut par pièce, motif de refus,
  bouton Remplacer, progression).
- `/admin` → rubrique « Vérification des professionnels » : filtre par catégorie, recherche,
  fiche dossier, validation/refus **par document**, demande de complément, commentaire,
  historique (`admin_activity`).

## 5. Lotissement proposé

| Lot | Contenu | Fichiers principaux |
|---|---|---|
| L1 | Migration `0011` : enum catégories, colonnes dossier + documents, nouveau statut, policies | `supabase/migrations/0011_*.sql`, `schema.sql` |
| L2 | Source de vérité catégories/exigences + helper serveur de validation | `src/lib/professionnel/*` |
| L3 | Formulaire dynamique `/pro` | `src/components/pro-form.tsx` |
| L4 | « Mes justificatifs » + remplacement versionné | `src/app/espace/professionnel/*` |
| L5 | Vérification admin document par document + historique | `src/components/admin-applications.tsx`, `src/app/admin/*` |
| L6 | Restrictions d'accès selon statut + notifications | middleware, `notifications`, `/api/emails` |

## 6. Risques et points à trancher

1. **Données existantes** : les dossiers en cours ont `metier` libre ; aucune catégorie ne peut en
   être déduite sans ambiguïté (« Établissement touristique » ≠ hôtel/campement/auberge). Ils
   devront être reclassés manuellement ou rester `categorie = null`.
2. **Deux sources SQL** : `schema.sql` et `migrations/0010` dupliquent le même objet ; toute
   évolution doit être répercutée aux deux endroits, et le README annonce 7 scripts alors que 10
   migrations existent.
3. **Suppression des pièces par le candidat** autorisée aujourd'hui : incompatible avec la
   conservation de l'historique — à remplacer par le versionnement.
4. **Accès commercial** : les modules réservés aux professionnels validés n'existent pas encore ;
   le gating devra être posé en même temps que ces modules pour éviter un faux sentiment de sécurité.
5. **URL signées** : elles sont générées côté navigateur (durée 300 s). Elles doivent passer côté
   serveur et la consultation être journalisée.

## 7. Prochaine étape

Validation de ce document et des décisions ci-dessus, puis exécution du lot L1 seul, avec revue
avant de poursuivre.
