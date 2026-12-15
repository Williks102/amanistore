import type { Metadata } from 'next';
import { ShopView } from '@/components/ShopView';
import { fetchCatalogStrict, type CatalogSnapshot } from '@/lib/firestore-rest';
import { pageMetadata } from '@/lib/seo';
import { SITE } from '@/lib/site';

// L'adresse canonique reste /shop, même ouverte avec ?category=… ou ?collection=… (ce sont des filtres, pas des pages à indexer).
export const metadata: Metadata = pageMetadata({ title: SITE.seo.shopTitle, description: SITE.seo.shopDescription, path: '/shop' });

/**
 * Rendu à chaque requête (les filtres de l'adresse sont lus par la vue), avec les données de Firestore mises en cache
 * 2 minutes: le HTML contient la liste des produits pour Google. Sans cela, la page est servie vide et remplie par
 * JavaScript. Si Firestore ne répond pas, le navigateur charge lui-même la liste (avec « Réessayer » en cas d'échec).
 */
export const dynamic = 'force-dynamic';

export default async function ShopPage() {
  let initial: CatalogSnapshot | null = null;
  try {
    initial = await fetchCatalogStrict(120);
  } catch (error) {
    console.error('Boutique: lecture serveur impossible, chargement par le navigateur:', error instanceof Error ? error.message : error);
  }
  return <ShopView initial={initial} />;
}
