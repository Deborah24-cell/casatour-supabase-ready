# CasaTour

CasaTour est une plateforme touristique consacrée à la Casamance : destinations, professionnels locaux, activités, artisanat et communauté.

## Installation

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Renseignez `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` avec les valeurs de **Project Settings > API** dans Supabase. Exécutez ensuite `supabase/schema.sql` dans le SQL Editor Supabase.

L’authentification e-mail/téléphone utilise Supabase Auth. Configurez les fournisseurs et l’URL de redirection `/auth/callback` dans Supabase. Après création du premier compte, promouvez explicitement l’utilisateur dans `public.profiles` pour activer l’administration.

## Commandes

```bash
npm run dev
npm run lint
npm run build
npm run start
```

Les routes `/admin` et `/tableau-de-bord` sont protégées côté serveur. Les réservations, commandes, candidatures professionnelles et actions de modération restent des démonstrations jusqu’à l’ajout de leurs tables et politiques RLS dédiées.
