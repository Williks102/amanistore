export type HomeTile = { id: string; name: string; href: string; imageUrl?: string; count?: number };

/**
 * Catégories de l'accueil: les 3 mieux fournies forment la grande bande sous le héros, les autres deviennent
 * des liens rapides. À nombre égal, l'ordre d'origine est conservé (tri stable). Une catégorie vide n'apparaît pas.
 */
export function splitCategoryTiles(tiles: HomeTile[], bandSize = 3): { band: HomeTile[]; others: HomeTile[] } {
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
