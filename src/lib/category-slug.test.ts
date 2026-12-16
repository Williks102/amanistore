import { describe, expect, it } from 'vitest';
import { categoryPath, categorySlugs, resolveCategorySlug, slugify } from './category-slug';

describe('slugify', () => {
  it('sans accents, espaces ni ponctuation', () => {
    expect(slugify('Compensées')).toBe('compensees');
    expect(slugify('Escarpin Petit Talon')).toBe('escarpin-petit-talon');
    expect(slugify("Compensées-Lanière")).toBe('compensees-laniere');
    expect(slugify("L'été  &  Co.")).toBe('lete-co');
    expect(slugify('  Sacs à main  ')).toBe('sacs-a-main');
  });
  it('nom vide ou sans lettre: « categorie »; longueur bornée sans tiret final', () => {
    expect(slugify('')).toBe('categorie');
    expect(slugify('***')).toBe('categorie');
    expect(slugify(undefined as any)).toBe('categorie');
    const long = slugify('mot '.repeat(40));
    expect(long.length).toBeLessThanOrEqual(60);
    expect(long.endsWith('-')).toBe(false);
  });
});

describe('categorySlugs', () => {
  it('une adresse par catégorie', () => {
    const m = categorySlugs([{ id: 'a1', name: 'Sandales' }, { id: 'b2', name: 'Escarpin' }]);
    expect([...m.entries()]).toEqual([['a1', 'sandales'], ['b2', 'escarpin']]);
  });
  it('homonymes: stables, quel que soit l’ordre de la liste, et jamais identiques', () => {
    const a = { id: 'zzzz1', name: 'Mules' }, b = { id: 'aaaa2', name: 'mules' }, c = { id: 'mmmm3', name: 'Mulés' };
    const one = categorySlugs([a, b, c]);
    const two = categorySlugs([c, a, b]);
    expect(Object.fromEntries(one)).toEqual(Object.fromEntries(two));
    expect(new Set(one.values()).size).toBe(3);
    expect(one.get('aaaa2')).toBe('mules'); // identifiant le plus petit: adresse simple
  });
});

describe('resolveCategorySlug', () => {
  const cats = [{ id: 'c1', name: 'Sandales' }, { id: 'c2', name: 'Sacs à main' }];
  it('trouve par adresse', () => {
    expect(resolveCategorySlug('sacs-a-main', cats)).toEqual({ kind: 'found', category: cats[1] });
  });
  it('un identifiant redirige vers l’adresse actuelle (nom changé, ancien lien)', () => {
    expect(resolveCategorySlug('c1', cats)).toEqual({ kind: 'redirect', category: cats[0] });
  });
  it('inconnue: introuvable (jamais une autre catégorie)', () => {
    expect(resolveCategorySlug('bijoux', cats)).toEqual({ kind: 'missing' });
    expect(resolveCategorySlug('', cats)).toEqual({ kind: 'missing' });
    expect(resolveCategorySlug('sandales/../x', cats)).toEqual({ kind: 'missing' });
  });
});

describe('categoryPath', () => {
  const cats = [{ id: 'c1', name: 'Sandales' }, { id: 'c2', name: 'Sandales' }];
  it('adresse de la page de la catégorie, cohérente avec resolveCategorySlug', () => {
    for (const c of cats) {
      const slug = categoryPath(c, cats).replace('/categorie/', '');
      expect(resolveCategorySlug(slug, cats)).toEqual({ kind: 'found', category: c });
    }
  });
  it('catégorie absente de la liste: ajoutée pour le calcul (jamais d’erreur)', () => {
    expect(categoryPath({ id: 'x9', name: 'Bijoux' }, [])).toBe('/categorie/bijoux');
  });
});
