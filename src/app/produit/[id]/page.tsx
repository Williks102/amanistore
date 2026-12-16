import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductPageView } from '@/components/ProductPageView';
import { fetchCollectionStrict, fetchShoeById } from '@/lib/firestore-rest';
import { categoryPath } from '@/lib/category-slug';
import { breadcrumbJsonLd } from '@/lib/seo';
import type { Category } from '@/lib/types';
import { isListable } from '@/lib/product-validation';
import { stockSummaryFor } from '@/lib/attributes';
import { SITE } from '@/lib/site';

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  let shoe;
  try {
    shoe = await fetchShoeById(id);
  } catch {
    return { title: SITE.name }; // panne passagère de Firestore: la page elle-même affichera l'erreur avec « Réessayer »
  }
  if (!shoe || !isListable(shoe)) return { title: 'Produit introuvable', robots: { index: false } };

  const title = `${shoe.name} — ${SITE.name}`;
  const description = `${shoe.name}, ${shoe.price.toLocaleString('fr-FR')} XOF. ${shoe.description ?? ''}`.trim().slice(0, 200);
  return {
    title,
    description,
    alternates: { canonical: `/produit/${id}` },
    openGraph: { title, description, type: 'website', url: `/produit/${id}`, siteName: SITE.name, locale: 'fr_FR', images: [{ url: shoe.gridImage.url, alt: shoe.name }] },
    twitter: { card: 'summary_large_image', title, description, images: [shoe.gridImage.url] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const shoe = await fetchShoeById(id);
  if (!shoe || !isListable(shoe)) notFound();

  // Données structurées: permet à Google d'afficher le prix et la disponibilité.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: shoe.name,
    description: shoe.description,
    image: [shoe.gridImage.url, ...(shoe.detailImages ?? []).map((i) => i.url)],
    offers: {
      '@type': 'Offer',
      url: `${SITE.url}/produit/${id}`,
      priceCurrency: 'XOF',
      price: shoe.price,
      availability: stockSummaryFor(shoe).soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
    },
  };

  // Catégorie du produit (fil d'Ariane et lien vers sa page): facultatif, une panne de lecture ne doit pas empêcher d'afficher le produit.
  let category: { name: string; href: string } | null = null;
  let crumbs: unknown = null;
  try {
    const categories = await fetchCollectionStrict<Category>('categories');
    const found = categories.find((c) => c.id === shoe.categoryId);
    if (found) {
      const href = categoryPath(found, categories);
      category = { name: found.name, href };
      crumbs = breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: 'Boutique', path: '/shop' }, { name: found.name, path: href }, { name: shoe.name, path: `/produit/${id}` }]);
    }
  } catch { /* sans fil d'Ariane */ }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      {crumbs ? <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs).replace(/</g, '\\u003c') }} /> : null}
      <ProductPageView shoe={shoe} category={category} />
    </>
  );
}
