# Référencement Google (SEO): état et suite

## Fait
- **Étape 1 (PR #36)**: un titre, une description et une adresse canonique par page; accueil et boutique rendus côté serveur (produits dans le HTML); données structurées `Organization`; balise de vérification Search Console (`GOOGLE_SITE_VERIFICATION`).
- **Étape 2**: **pages de catégorie** `/categorie/<nom>` (« Sandales à Abidjan — Amani's »), rendues côté serveur avec leurs produits, fil d'Ariane (visible et en données structurées `BreadcrumbList`), liens vers les autres catégories, ajoutées au plan du site (seulement les catégories qui ont des modèles); lien et fil d'Ariane vers la catégorie depuis chaque fiche produit; liens de l'accueil, du menu et du pied de page repointés vers ces pages.

## Comportements à connaître
| Cas | Réponse |
|---|---|
| Catégorie connue | 200, indexable |
| Ancienne adresse avec identifiant (`/categorie/<id>`) ou nom changé | **308** vers l'adresse actuelle |
| Catégorie inconnue | **404** |
| Catégorie sans modèle | 200, `noindex`, absente du sitemap |
| **Firestore en panne** | **500** (jamais 404): Google réessaie plus tard |

Un changement de **nom** de catégorie change son adresse (l'ancienne adresse par nom donne un 404; seule l'adresse avec identifiant redirige). Il vaut mieux ne pas renommer une catégorie déjà référencée.

## À faire par le propriétaire (hors code)
1. **Search Console**: propriété `https://amanis.vercel.app/`, vérification par balise HTML (`GOOGLE_SITE_VERIFICATION` dans Vercel), sitemap, « Inspection d'URL » puis « Demander l'indexation » (accueil et une page de catégorie).
2. **Nom de domaine à soi** (`amanis.ci`, `.com`…): renforce le référencement; `NEXT_PUBLIC_SITE_URL` sert déjà à changer l'adresse du site (sitemap, aperçus, canoniques).
3. **Descriptions de produits** plus complètes (matière, hauteur de talon, entretien): c'est ce que Google lit.
4. **Page Contact**: confirmer ou corriger les adresses et téléphones des 3 boutiques (ils ressemblent à des valeurs de démonstration); ensuite on pourra publier une fiche `Store` par boutique.
5. **Google Business Profile** (fiche Google Maps) pour chaque boutique: c'est ce qui fait apparaître la boutique sur la carte.

## Idées pour la suite
Pages de collection (`/collection/<nom>`), textes d'introduction modifiables par catégorie dans l'admin, avis clients vérifiés (note dans les résultats Google), images avec texte alternatif plus descriptif.
