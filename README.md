# DigiT'ech Business – Boutique en ligne

Boutique d'électroménager pour le Sénégal, avec paiement à la livraison, et son espace administrateur.

- **Côté client** : catalogue avec catégories et recherche, page produit (le lien à mettre dans vos pubs), formulaire de commande à 3 champs (nom, téléphone, ville), page de confirmation.
- **Côté admin** (`/admin`) : tableau de bord (chiffre d'affaires, bénéfice, taux de livraison…), gestion des commandes et de leurs statuts, ajout manuel de commandes, gestion des produits et des photos, dépenses, réglages.

## Comment ça marche

1. Le client clique sur une pub et arrive sur la page produit, puis commande en donnant son nom, son téléphone et sa ville.
2. La commande apparaît dans **Admin › Commandes** avec le statut **Nouvelle**.
3. Vous appelez le client avec le bouton « Appeler » ou « WhatsApp », puis vous cliquez **Confirmée par téléphone**.
4. Une fois le colis livré et payé, vous cliquez **Livrée et payée**. Le stock baisse et la vente entre dans le chiffre d'affaires.
5. Si le client refuse, vous cliquez **Annuler / refusée**.

**Règles de calcul**

- **Chiffre d'affaires** : le total des produits des commandes *livrées* sur la période. Les frais de livraison payés par le client ne sont pas comptés.
- **Bénéfice net** : chiffre d'affaires − prix d'achat des produits livrés − dépenses (publicité, livraison, autres).
- **Taux de livraison** : livrées ÷ (livrées + annulées), parmi les commandes reçues sur la période.
- **Prix et prix d'achat** : ils sont copiés dans la commande au moment où elle est passée. Changer un prix ne modifie donc jamais l'historique.
- **Prix d'achat** : il n'est jamais envoyé au navigateur des clients.

## Technique

| Élément | Choix |
|---|---|
| Application | Next.js 16 (App Router, Server Actions), React 19, TypeScript |
| Style | Tailwind CSS 4, polices Inter et Space Grotesk hébergées avec le site |
| Base de données | PostgreSQL avec Drizzle ORM (Neon, Supabase ou Vercel Postgres) |
| Photos | Vercel Blob (facultatif), compressées dans le navigateur avant l'envoi |
| Sécurité admin | Mot de passe unique et session signée (cookie httpOnly, 7 jours) ; chaque page et chaque action revérifie la session |
| Tests | `node:test` sur la logique métier, test de bout en bout validé dans Chrome |

## Mise en ligne sur Vercel (environ 15 minutes, gratuit)

1. **Créer le projet** : sur [vercel.com](https://vercel.com), cliquez *Add New › Project* et importez ce dépôt GitHub.
2. **Ajouter la base de données, avant le premier déploiement** : dans le projet, ouvrez *Storage › Create Database › Neon (Postgres)* et reliez-la au projet en cochant Production et Preview. La variable `DATABASE_URL` (ou `POSTGRES_URL`, les deux sont acceptées) est ajoutée automatiquement. Sans base, le déploiement s'arrête avec le message « Aucune base de données configurée ».
3. **Ajouter le stockage des photos** : dans *Storage › Create › Blob*. La variable `BLOB_READ_WRITE_TOKEN` est ajoutée automatiquement.
4. **Ajouter les variables** dans *Settings › Environment Variables* :
   - `ADMIN_PASSWORD` : votre mot de passe admin, long et unique.
   - `SESSION_SECRET` : 32 caractères aléatoires ou plus. Pour en générer un : `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`
5. **Déployer** : à chaque déploiement, le script `vercel-build` met la base à jour (migrations) avant de construire le site.
6. Ouvrez `https://votre-site.vercel.app/admin`, connectez-vous et allez dans **Réglages** pour saisir le téléphone de la boutique et les frais de livraison. Ajoutez ensuite vos produits.

Pour utiliser votre propre nom de domaine (par exemple `digitech.sn`), passez par *Settings › Domains* dans Vercel.

## Développement en local

Prérequis : Node.js 22 et une base PostgreSQL.

```bash
npm install
cp .env.example .env.local     # puis remplissez les valeurs
npm run db:migrate             # crée les tables
npm run db:seed                # facultatif : 6 produits de départ (stock à 0)
npm run dev                    # http://localhost:3000 et /admin
```

| Commande | Rôle |
|---|---|
| `npm test` | Tests de la logique métier (statuts, calculs, téléphone, validation) |
| `npm run typecheck` / `npm run lint` | Vérifications de code |
| `npm run db:generate` | Crée une nouvelle migration après une modification de `src/db/schema.ts` |

## Organisation du code

```
src/
  app/(boutique)/        pages clients : catalogue, produit, commande, merci
  app/admin/             connexion, tableau de bord, commandes, produits, dépenses, réglages
  app/admin/actions.ts   toutes les actions admin (chacune vérifie la session)
  db/schema.ts           tables : products, orders, order_items, expenses, settings
  lib/                   logique métier testée : orders, metrics, phone, validation
  lib/data/              lectures en base (shop = public, admin = protégé)
drizzle/                 migrations SQL
scripts/                 migrate.ts, seed.ts
```

## Pistes pour la suite

- Ajouter le pixel Meta (et TikTok) pour suivre les ventes venues des pubs.
- Recevoir une alerte WhatsApp ou e-mail à chaque nouvelle commande.
- Créer plusieurs comptes admin (par exemple un pour le livreur, avec des droits limités).
