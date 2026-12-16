import type { Metadata } from 'next';
import { HomeView } from '@/components/HomeView';
import { fetchCatalogStrict, type CatalogSnapshot } from '@/lib/firestore-rest';
import { jsonLdString, organizationJsonLd, pageMetadata } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata: Metadata = pageMetadata({ title: SITE.seo.homeTitle, description: SITE.seo.homeDescription, path: '/' });

/** Page rafraîchie au plus toutes les 2 minutes: le HTML contient les produits, sans appel à Firestore à chaque visite. */
export const revalidate = 120;

/**
 * Accueil rendu côté serveur: Google reçoit les nouveautés, catégories et collections dans le HTML (avant, il n'y avait que
 * l'en-tête, les produits arrivaient après l'exécution de JavaScript). Si Firestore ne répond pas, on n'affiche pas
 * « aucun produit »: le navigateur charge les données lui-même, avec « Réessayer » en cas d'échec.
 */
export default async function HomePage() {
  let initial: CatalogSnapshot | null = null;
  try {
    initial = await fetchCatalogStrict(revalidate);
  } catch (error) {
    console.error("Accueil: lecture serveur impossible, chargement par le navigateur:", error instanceof Error ? error.message : error);
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(organizationJsonLd()) }} />
      <HomeView initial={initial} />
    </>
  );
}
