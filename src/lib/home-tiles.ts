/** Nombre de vignettes de la grande bande de l'accueil (Chaussures, Sacs, Bijoux, Vêtements). */
export const HOME_BAND_SIZE = 4;

export type HomeTile = { id: string; name: string; href: string; imageUrl?: string; count?: number; /** Collection choisie pour la bande de l'accueil. */ featured?: boolean };

/**
 * Catégories de l'accueil: les 4 mieux fournies forment la grande bande sous le héros, les autres deviennent
 * des liens rapides. À nombre égal, l'ordre d'origine est conservé (tri stable). Une catégorie vide n'apparaît pas.
 */
export function splitCategoryTiles(tiles: HomeTile[], bandSize = HOME_BAND_SIZE): { band: HomeTile[]; others: HomeTile[] } {
  const filled = tiles.filter((t) => (t.count ?? 0) > 0);
  const ranked = filled.map((t, i) => ({ t, i })).sort((a, b) => (b.t.count ?? 0) - (a.t.count ?? 0) || a.i - b.i);
  const band = ranked.slice(0, bandSize).map((x) => x.t);
  const inBand = new Set(band.map((t) => t.id));
  return { band, others: filled.filter((t) => !inBand.has(t.id)) };
}

/** Image du héros: le premier « coup de cœur » ayant une photo, sinon la nouveauté la plus récente (la liste arrive déjà triée). */
export function pickHeroImage(featured: Array<{ name: string; gridImage?: { url?: string } }>, latest: Array<{ name: string; gridImage?: { url?: string } }>): { url: string; name: string } | null {
  for (const shoe of [...featured, ...latest]) {
    const url = shoe.gridImage?.url;
    if (url) return { url, name: shoe.name };
  }
  return null;
}

export type HomeBand = {
  /** Vignettes de la grande bande (4 au plus). */
  band: HomeTile[];
  source: 'collections' | 'categories';
  /** Liens rapides « Toutes les catégories ». */
  categoryLinks: HomeTile[];
  /** Collections qui ne sont pas déjà dans la bande. */
  collectionLinks: HomeTile[];
};

/**
 * Contenu de la bande de l'accueil. Si la boutique a mis des collections « à l'accueil » (par exemple Chaussures, Sacs,
 * Bijoux, chacune regroupant ses catégories), ce sont elles. Sinon, les 4 catégories les mieux fournies.
 * Une vignette sans produit n'apparaît jamais.
 */
export function chooseHomeBand(categories: HomeTile[], collections: HomeTile[], bandSize = HOME_BAND_SIZE): HomeBand {
  const filledCollections = collections.filter((c) => (c.count ?? 0) > 0);
  const featured = filledCollections.filter((c) => c.featured === true).slice(0, bandSize);
  if (featured.length > 0) {
    const inBand = new Set(featured.map((c) => c.id));
    return {
      band: featured,
      source: 'collections',
      categoryLinks: categories.filter((c) => (c.count ?? 0) > 0),
      collectionLinks: filledCollections.filter((c) => !inBand.has(c.id)),
    };
  }
  const { band, others } = splitCategoryTiles(categories, bandSize);
  return { band, source: 'categories', categoryLinks: others, collectionLinks: filledCollections };
}
