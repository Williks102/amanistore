import type { MetadataRoute } from 'next';
import { fetchAllShoes, fetchCollectionStrict } from '@/lib/firestore-rest';
import { categoryPath } from '@/lib/category-slug';
import type { Category } from '@/lib/types';
import { isListable } from '@/lib/product-validation';
import { SITE } from '@/lib/site';

/** Plan du site pour Google: pages principales et une adresse par produit affichable. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const shoes = (await fetchAllShoes()).filter(isListable);
  // Pages de catégorie: seulement celles qui ont au moins un modèle affichable. Si la liste des catégories est
  // injoignable, le plan du site reste publié sans elles (il sera complété à la prochaine lecture).
  let categories: Category[] = [];
  try { categories = await fetchCollectionStrict<Category>('categories'); } catch { /* sans catégories */ }
  const withProducts = categories.filter((c) => shoes.some((s) => s.categoryId === c.id));
  const pages: MetadataRoute.Sitemap = [
    { url: SITE.url, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE.url}/shop`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE.url}/contact`, changeFrequency: 'yearly', priority: 0.3 },
  ];
  const categoryPages: MetadataRoute.Sitemap = withProducts.map((c) => ({
    url: `${SITE.url}${categoryPath(c, categories)}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));
  const products: MetadataRoute.Sitemap = shoes.map((shoe) => ({
    url: `${SITE.url}/produit/${shoe.id}`,
    lastModified: shoe.createdAt ? new Date(shoe.createdAt) : undefined,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));
  return [...pages, ...categoryPages, ...products];
}
