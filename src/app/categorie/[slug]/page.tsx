import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { CategoryPageView } from '@/components/CategoryPageView';
import { categoryPath, resolveCategorySlug } from '@/lib/category-slug';
import { fetchCatalogStrict } from '@/lib/firestore-rest';
import { isListable } from '@/lib/product-validation';
import { stockSummaryFor } from '@/lib/attributes';
import { breadcrumbJsonLd, categoryMetadata, jsonLdString } from '@/lib/seo';
import { SITE } from '@/lib/site';
import type { Category, Shoe } from '@/lib/types';

type Props = { params: Promise<{ slug: string }> };

/** Régénérée au plus toutes les 2 minutes: les produits sont dans le HTML, sans lecture de Firestore à chaque visite. */
export const revalidate = 120;

/** Produits affichables de la catégorie: les plus récents d'abord, les épuisés en dernier (comme dans la boutique). */
function productsOf(category: Category, shoes: Shoe[]): Shoe[] {
  const mine = shoes.filter((s) => s.categoryId === category.id && isListable(s));
  return [...mine.filter((s) => !stockSummaryFor(s).soldOut), ...mine.filter((s) => stockSummaryFor(s).soldOut)];
}

const minPriceOf = (shoes: Shoe[]): number | null => (shoes.length ? Math.min(...shoes.map((s) => s.price)) : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { shoes, categories } = await fetchCatalogStrict(revalidate);
    const match = resolveCategorySlug(slug, categories);
    if (match.kind === 'missing') return { title: `Catégorie introuvable — ${SITE.name}`, robots: { index: false } };
    const category = categories.find((c) => c.id === match.category.id)!;
    const mine = productsOf(category, shoes);
    return categoryMetadata({ name: category.name, count: mine.length, minPrice: minPriceOf(mine), path: categoryPath(category, categories) });
  } catch {
    return { title: SITE.name }; // panne de Firestore: la page elle-même affichera l'erreur (jamais « introuvable »)
  }
}

/**
 * Page d'une catégorie, rendue côté serveur (« sandales à Abidjan »). Une catégorie inconnue donne une vraie page 404;
 * un identifiant (ancienne adresse, nom changé depuis) redirige définitivement vers l'adresse actuelle. Une panne de
 * Firestore n'est PAS un 404: l'erreur remonte (page d'erreur avec « Réessayer »), et Google réessaiera plus tard.
 */
export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const { shoes, categories } = await fetchCatalogStrict(revalidate);
  const match = resolveCategorySlug(slug, categories);
  if (match.kind === 'missing') notFound();
  const category = categories.find((c) => c.id === match.category.id)!;
  const path = categoryPath(category, categories);
  if (match.kind === 'redirect') permanentRedirect(path);

  const mine = productsOf(category, shoes);
  const counts = Object.fromEntries(categories.map((c) => [c.id, productsOf(c, shoes).length]));
  const crumbs = breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: 'Boutique', path: '/shop' }, { name: category.name, path }]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(crumbs) }} />
      <CategoryPageView category={category} categories={categories} counts={counts} shoes={mine} minPrice={minPriceOf(mine)} />
    </>
  );
}
