import { describe, expect, it } from 'vitest';
import { chooseHomeBand, HOME_BAND_SIZE, pickHeroImage, splitCategoryTiles, type HomeTile } from './home-tiles';

const tile = (id: string, count?: number): HomeTile => ({ id, name: id.toUpperCase(), href: `/shop?category=${id}`, count });

describe('splitCategoryTiles', () => {
  it('les 4 plus fournies forment la bande, les autres suivent, rien n’est perdu', () => {
    const { band, others } = splitCategoryTiles([tile('a', 2), tile('b', 9), tile('c', 5), tile('d', 7), tile('e', 1)]);
    expect(band.map((t) => t.id)).toEqual(['b', 'd', 'c', 'a']);
    expect(others.map((t) => t.id)).toEqual(['e']);
  });
  it('la taille de la bande est une constante partagée', () => {
    expect(HOME_BAND_SIZE).toBe(4);
  });
  it('égalité: l’ordre d’origine est gardé', () => {
    expect(splitCategoryTiles([tile('x', 4), tile('y', 4), tile('z', 4), tile('w', 4), tile('v', 4)]).band.map((t) => t.id)).toEqual(['x', 'y', 'z', 'w']);
  });
  it('catégories vides ou sans compte: absentes', () => {
    const { band, others } = splitCategoryTiles([tile('a', 0), tile('b'), tile('c', 3)]);
    expect(band.map((t) => t.id)).toEqual(['c']);
    expect(others).toEqual([]);
  });
  it('moins de catégories que la bande: elle est plus courte; liste vide: rien', () => {
    expect(splitCategoryTiles([tile('a', 1), tile('b', 2)]).band).toHaveLength(2);
    expect(splitCategoryTiles([])).toEqual({ band: [], others: [] });
  });
  it('taille de bande réglable', () => {
    expect(splitCategoryTiles([tile('a', 3), tile('b', 2), tile('c', 1)], 2).others.map((t) => t.id)).toEqual(['c']);
  });
});

describe('pickHeroImage', () => {
  const s = (name: string, url?: string) => ({ name, gridImage: url ? { url } : undefined });
  it('coup de cœur d’abord, sinon nouveauté', () => {
    expect(pickHeroImage([s('Coup', 'u1')], [s('Neuf', 'u2')])).toEqual({ url: 'u1', name: 'Coup' });
    expect(pickHeroImage([], [s('Neuf', 'u2')])).toEqual({ url: 'u2', name: 'Neuf' });
  });
  it('saute les produits sans photo; aucun produit: null', () => {
    expect(pickHeroImage([s('Sans')], [s('Sans2', ''), s('Avec', 'u3')])).toEqual({ url: 'u3', name: 'Avec' });
    expect(pickHeroImage([], [])).toBeNull();
  });
});

describe('chooseHomeBand', () => {
  const cats = [tile('c1', 9), tile('c2', 5), tile('c3', 4), tile('c4', 1)];
  const col = (id: string, count: number, featured?: boolean): HomeTile => ({ id, name: id, href: `/shop?collection=${id}`, count, featured });

  it('sans collection à l’accueil: les catégories les mieux fournies', () => {
    const r = chooseHomeBand([...cats, tile('c5', 3)], [col('x', 3)]);
    expect(r.source).toBe('categories');
    expect(r.band.map((t) => t.id)).toEqual(['c1', 'c2', 'c3', 'c5']);
    expect(r.categoryLinks.map((t) => t.id)).toEqual(['c4']);
    expect(r.collectionLinks.map((t) => t.id)).toEqual(['x']);
  });
  it('collections à l’accueil (Chaussures, Sacs, Bijoux, Vêtements): elles forment la bande', () => {
    const r = chooseHomeBand(cats, [col('chaussures', 20, true), col('sacs', 6, true), col('bijoux', 4, true), col('vetements', 8, true), col('ete', 3)]);
    expect(r.source).toBe('collections');
    expect(r.band.map((t) => t.id)).toEqual(['chaussures', 'sacs', 'bijoux', 'vetements']);
    expect(r.collectionLinks.map((t) => t.id)).toEqual(['ete']);      // pas de doublon avec la bande
    expect(r.categoryLinks.map((t) => t.id)).toEqual(['c1', 'c2', 'c3', 'c4']); // toutes les catégories restent accessibles
  });
  it('une collection à l’accueil sans produit n’apparaît pas; plafond de la bande', () => {
    const r = chooseHomeBand(cats, [col('a', 0, true), col('b', 2, true), col('c', 2, true), col('d', 2, true), col('e', 2, true), col('f', 2, true)]);
    expect(r.band.map((t) => t.id)).toEqual(['b', 'c', 'd', 'e']);
    expect(r.collectionLinks.map((t) => t.id)).toEqual(['f']);
  });
  it('seule une collection à l’accueil est vide: retour aux catégories', () => {
    expect(chooseHomeBand(cats, [col('a', 0, true)]).source).toBe('categories');
  });
  it('rien du tout: bande vide', () => {
    expect(chooseHomeBand([], [])).toMatchObject({ band: [], categoryLinks: [], collectionLinks: [] });
  });
});
