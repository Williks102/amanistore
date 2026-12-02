import { describe, expect, it } from 'vitest';
import { pickHeroImage, splitCategoryTiles, type HomeTile } from './home-tiles';

const tile = (id: string, count?: number): HomeTile => ({ id, name: id.toUpperCase(), href: `/shop?category=${id}`, count });

describe('splitCategoryTiles', () => {
  it('les 3 plus fournies forment la bande, les autres suivent, rien n’est perdu', () => {
    const { band, others } = splitCategoryTiles([tile('a', 2), tile('b', 9), tile('c', 5), tile('d', 7), tile('e', 1)]);
    expect(band.map((t) => t.id)).toEqual(['b', 'd', 'c']);
    expect(others.map((t) => t.id)).toEqual(['a', 'e']); // ordre d'origine
  });
  it('égalité: l’ordre d’origine est gardé', () => {
    expect(splitCategoryTiles([tile('x', 4), tile('y', 4), tile('z', 4), tile('w', 4)]).band.map((t) => t.id)).toEqual(['x', 'y', 'z']);
  });
  it('catégories vides ou sans compte: absentes', () => {
    const { band, others } = splitCategoryTiles([tile('a', 0), tile('b'), tile('c', 3)]);
    expect(band.map((t) => t.id)).toEqual(['c']);
    expect(others).toEqual([]);
  });
  it('moins de 3 catégories: la bande est plus courte; liste vide: rien', () => {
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
