/**
 * Adresses lisibles des catégories (`/categorie/sandales`): le nom, sans accents ni espaces ni ponctuation.
 * Deux catégories qui donneraient la même adresse se distinguent par le début de leur identifiant, de façon
 * stable (l'ordre dans la liste ne change rien). Une ancienne adresse avec l'identifiant (`/categorie/<id>`)
 * reste reconnue pour être redirigée vers la bonne.
 */
export type SlugCategory = { id: string; name: string };

export function slugify(name: string): string {
  const slug = String(name ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
  return slug || 'categorie';
}

/** Adresse (sans `/categorie/`) de chaque catégorie, par identifiant. */
export function categorySlugs(categories: SlugCategory[]): Map<string, string> {
  const byBase = new Map<string, SlugCategory[]>();
  for (const c of categories) {
    const base = slugify(c.name);
    byBase.set(base, [...(byBase.get(base) ?? []), c]);
  }
  const out = new Map<string, string>();
  for (const [base, group] of byBase) {
    if (group.length === 1) { out.set(group[0].id, base); continue; }
    // Homonymes: la première (identifiant le plus petit) garde l'adresse simple, les autres reçoivent un suffixe stable.
    const sorted = [...group].sort((a, b) => a.id.localeCompare(b.id));
    sorted.forEach((c, i) => out.set(c.id, i === 0 ? base : `${base}-${c.id.slice(0, 4).toLowerCase().replace(/[^a-z0-9]/g, '') || i + 1}`));
  }
  return out;
}

export const CATEGORY_BASE = '/categorie';

/** Adresse complète d'une catégorie; sans la liste des catégories (inconnue), on retombe sur le filtre de la boutique. */
export function categoryPath(category: SlugCategory, all: SlugCategory[]): string {
  const slug = categorySlugs(all.some((c) => c.id === category.id) ? all : [...all, category]).get(category.id);
  return slug ? `${CATEGORY_BASE}/${slug}` : `/shop?category=${encodeURIComponent(category.id)}`;
}

export type SlugMatch =
  | { kind: 'found'; category: SlugCategory }
  | { kind: 'redirect'; category: SlugCategory } // l'adresse donnée est un identifiant ou une ancienne forme: rediriger
  | { kind: 'missing' };

/** Retrouve la catégorie d'une adresse. Un identifiant (ancienne adresse, nom changé depuis) redirige vers l'adresse actuelle. */
export function resolveCategorySlug(slug: string, categories: SlugCategory[]): SlugMatch {
  const wanted = String(slug ?? '');
  const slugs = categorySlugs(categories);
  const direct = categories.find((c) => slugs.get(c.id) === wanted);
  if (direct) return { kind: 'found', category: direct };
  const byId = categories.find((c) => c.id === wanted);
  return byId ? { kind: 'redirect', category: byId } : { kind: 'missing' };
}
