# CLAUDE.md — Amani's (boutique de chaussures)

## Stack
Next.js (App Router), Firebase (Auth, Firestore, Admin SDK dans les Server Actions), Cloudinary pour les images, Tailwind et composants shadcn/ui. Interface et messages en **français**, code en **anglais**.

## Tests
- `npm test` : tests unitaires (Server Actions, rôles, promos, stock), sans réseau.
- `npm run test:rules` : règles Firestore avec l'émulateur.
- Avant toute PR : `npx tsc --noEmit`, `npm test`, `npm run test:rules`, `npx next build`.

## Sécurité (à ne pas défaire)
- Toute Server Action sensible vérifie le jeton Firebase et le rôle (`src/lib/server-auth.ts`, rôles lus dans `roles/{uid}`, jamais dans `users/{uid}`).
- Une commande se crée seulement par `createOrder` (prix, remise, stock et code de livraison calculés côté serveur). Elle accepte les **invités** (jeton absent): limite de débit plus stricte (3 par 10 min et par IP), champ piège anti-robot, au plus 3 commandes en attente par numéro de téléphone, et un **secret propre à la commande** (renvoyé une seule fois, gardé sur l'appareil, relu par `getGuestOrder`). Un jeton fourni mais invalide est refusé, jamais traité comme un invité. Le secret ne sort jamais du serveur (`orderFromDoc` le retire). À la connexion, `claimGuestOrders` rattache au compte les commandes d'invité de l'appareil (preuve: le secret, supprimé ensuite).
- Le profil client (`users/{uid}`: nom, téléphone, adresse) est borné par les règles (100, 30 et 500 caractères) et ne permet toujours aucun rôle.
- Un produit au prix hors 1 000 à 1 000 000 XOF est masqué de la boutique et refusé par `createOrder`; pointures (16 à 50) et couleurs (palette `src/lib/colors.ts`) sont validées côté serveur.
- **Notifications de commande** (`src/lib/notify.ts`): Telegram et/ou e-mail (Resend), activés par les variables `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `RESEND_API_KEY`, `NOTIFY_EMAIL_TO` (et `NOTIFY_EMAIL_FROM`), saisies dans Vercel uniquement. Le message ne contient jamais téléphone, adresse ni code de livraison (services tiers); l'envoi part après la réponse (`after`) et ne peut pas faire échouer une commande; les jetons ne sont jamais journalisés ni renvoyés au navigateur.
- Les règles Firestore refusent par défaut ; les modifier impose de mettre à jour `tests/rules`.

## Pièges connus (vus en production)
- **Une Server Action ne renvoie que des objets simples.** Un champ Timestamp Firestore (`claimedAt`, `date`…) fait échouer la réponse et vide l'admin. Tout document renvoyé passe par `plainDoc` / `orderFromDoc` (`src/app/actions.ts`), et les commandes par une liste blanche de champs. Un test le garantit: ne pas le contourner.
- Un fichier `'use server'` n'exporte que des fonctions asynchrones.
- **Une action appelée dans `startTransition` doit être entourée d'un `try/catch`**: si sa réponse est perdue (coupure, délai dépassé), l'erreur remonte à la page entière (« Un souci est survenu ») au lieu de rester dans le composant.
- Une panne de lecture ne doit jamais s'afficher comme « introuvable » ou « aucune donnée »: erreur explicite avec « Réessayer » (`LoadError`, `src/app/error.tsx`), et chargement de l'admin source par source.
- Contrôler les **journaux d'erreurs de Vercel** après une mise en ligne importante.

## Référencement (SEO)
- Chaque page publique a **son titre, sa description et son adresse canonique** (`pageMetadata`, textes dans `SITE.seo`, `src/lib/site.ts`): deux pages identiques ne sont pas distinguées par Google. Les pages privées restent bloquées par `robots.ts`.
- **L'accueil et la boutique sont rendus côté serveur** avec les produits dans le HTML (`fetchCatalogStrict`, `HomeView`, `ShopView`). Une lecture qui échoue ne doit **jamais** devenir « aucun produit »: `fetchCollectionStrict` lève une erreur, la page laisse alors le navigateur charger (état de chargement, puis « Réessayer »). `fetchAllShoes` (sitemap) renvoie ce qu'elle a: ne pas l'utiliser pour une page.
- **Pages de catégorie** (`/categorie/<nom>`, `src/lib/category-slug.ts`): adresse tirée du nom (sans accents), homonymes distingués de façon stable, **un identifiant redirige (308) vers l'adresse actuelle**, une catégorie inconnue donne un vrai 404, et **une panne de Firestore donne une erreur 500, jamais un 404** (Google réessaie plus tard). Une catégorie sans modèle reste accessible mais `noindex` et absente du sitemap. Les liens (accueil, menu, pied de page) pointent vers ces pages; `/shop?category=…` reste le filtre de la boutique (canonique `/shop`).
- Les données structurées de la boutique (`organizationJsonLd`) ne contiennent **que des informations confirmées** (nom, site, logo, réseaux, WhatsApp). Les adresses et téléphones des boutiques de la page Contact ne sont pas publiés tant que le propriétaire ne les a pas confirmés.
- Vérification de propriété Google: variable `GOOGLE_SITE_VERIFICATION` dans Vercel (balise ajoutée par `layout.tsx`).

## Produits et attributs
- Un produit décrit ses choix par **attributs** (Pointure, Couleur, Taille, Matière…), 2 au plus, créés dans l'admin (`attributes`) et copiés sur le produit (`options`); stock par combinaison ou partagé par premier attribut (`variantStock`). Tout passe par `src/lib/attributes.ts` (`productOptions` lit aussi les produits anciens). Plan et état: `docs/plan-attributs.md`.
- Le serveur relit les attributs en base et revalide chaque choix dans `createOrder`: jamais de nom, valeur ou stock pris du navigateur.

## Interface et charte visuelle
Objectif : une boutique **chaleureuse, moderne et utilisable au téléphone** (audit et plan : `docs/audit-interface.md`).
- **Jetons de couleur** uniquement (`src/app/globals.css`) : pas de couleur en dur dans les écrans. Une nouvelle charte se branche en changeant ces valeurs.
- **Mobile d'abord** (360 px puis `md`), zones tactiles de **44 px** au moins, contraste **AA** (4,5:1) vérifié par calcul, jamais l'information par la couleur seule (un badge porte du texte), rien d'accessible uniquement au survol, pas de défilement horizontal de la page.
- Libellé toujours visible au-dessus d'un champ ; chaque liste a ses états chargement, vide et erreur ; animations de 200 ms au plus, coupées si `prefers-reduced-motion`.
- Chaque refonte se fait **une PR par étape**, mesurée à 390, 768 et 1280 px avant et après.
- **Mesurer aussi les fenêtres** (panier, formulaire de commande, filtres) à 320, 360 et 390 px: aucun élément ne doit dépasser de sa fenêtre ni être coupé. Un prix coupé dans le panier a échappé à la seule mesure de la taille des boutons.
