import { describe, expect, it } from 'vitest';
import { breadcrumbJsonLd, categoryIntro, categoryMetadata, jsonLdString, organizationJsonLd, pageMetadata } from './seo';
import { SITE } from './site';

describe('pageMetadata', () => {
  const m = pageMetadata({ title: 'Titre', description: 'Description', path: '/shop' });
  it('titre, description et adresse canonique de la page', () => {
    expect(m.title).toBe('Titre');
    expect(m.description).toBe('Description');
    expect(m.alternates?.canonical).toBe('/shop');
  });
  it('aperçus de partage cohérents avec la page', () => {
    expect(m.openGraph).toMatchObject({ title: 'Titre', description: 'Description', url: '/shop', siteName: SITE.name, locale: 'fr_FR' });
    expect(m.twitter).toMatchObject({ card: 'summary_large_image', title: 'Titre' });
  });
});

describe('textes de référencement', () => {
  const pages = [['accueil', SITE.seo.homeTitle, SITE.seo.homeDescription], ['boutique', SITE.seo.shopTitle, SITE.seo.shopDescription], ['contact', SITE.seo.contactTitle, SITE.seo.contactDescription]] as const;
  it('chaque page a son propre titre et sa propre description (Google ne distingue pas des pages identiques)', () => {
    expect(new Set(pages.map((p) => p[1])).size).toBe(3);
    expect(new Set(pages.map((p) => p[2])).size).toBe(3);
  });
  it.each(pages)('%s: longueurs raisonnables pour un résultat Google', (_n, title, description) => {
    expect(title.length).toBeGreaterThanOrEqual(20);
    expect(title.length).toBeLessThanOrEqual(65);
    expect(description.length).toBeGreaterThanOrEqual(70);
    expect(description.length).toBeLessThanOrEqual(165);
  });
});

describe('organizationJsonLd', () => {
  const d = organizationJsonLd();
  it('nom, adresse, logo et réseaux de la boutique', () => {
    expect(d).toMatchObject({ '@type': 'Organization', name: SITE.name, url: SITE.url, logo: `${SITE.url}/icon.svg` });
    expect(d.sameAs).toEqual([SITE.facebookUrl, SITE.instagramUrl]);
  });
  it('contact: le numéro WhatsApp public de la boutique, au format international', () => {
    expect(d.contactPoint.telephone).toBe('+2250172698282');
  });
  it('ne publie aucune adresse postale ni numéro de boutique (ceux de la page Contact sont à confirmer)', () => {
    expect(JSON.stringify(d)).not.toMatch(/streetAddress|07 0[1-3]/);
  });
});

describe('jsonLdString', () => {
  it('échappe « < » pour qu’aucun texte ne referme la balise script', () => {
    const out = jsonLdString({ name: '</script><b>x' });
    expect(out).not.toContain('<');
    expect(JSON.parse(out).name).toBe('</script><b>x');
  });
});

describe('pages de catégorie', () => {
  it('phrase factuelle: nombre de modèles et prix de départ', () => {
    expect(categoryIntro('Sandales', 12, 25000)).toBe('12 modèles de sandales, à partir de 25\u00a0000\u00a0XOF.');
    expect(categoryIntro('Mules', 1, 18000)).toMatch(/^1 modèle de mules,/);
    expect(categoryIntro('Mules', 3, null)).toBe('3 modèles de mules.');
    expect(categoryIntro('Mules', 0, null)).toMatch(/Aucun modèle de mules/);
  });
  it('titre, description et canonique propres à la catégorie', () => {
    const m = categoryMetadata({ name: 'Sandales', count: 12, minPrice: 25000, path: '/categorie/sandales' });
    expect(m.title).toBe("Sandales à Abidjan — Amani's");
    expect(String(m.description)).toBe("12 modèles de sandales, à partir de 25\u00a0000\u00a0XOF. Chez Amani's, à Abidjan: commande en ligne ou sur WhatsApp, livraison à votre adresse.");
    expect(m.alternates?.canonical).toBe('/categorie/sandales');
    expect(m.robots).toBeUndefined();
  });
  it('longueurs bornées même avec un nom très long', () => {
    const m = categoryMetadata({ name: 'Catégorie au nom vraiment démesuré '.repeat(4), count: 5, minPrice: 1000, path: '/categorie/x' });
    expect(String(m.title).length).toBeLessThanOrEqual(65);
    expect(String(m.description).length).toBeLessThanOrEqual(160);
  });
  it('catégorie vide: pas indexée (mais suivie), ce n’est pas une erreur', () => {
    const m = categoryMetadata({ name: 'Bijoux', count: 0, minPrice: null, path: '/categorie/bijoux' });
    expect(m.robots).toEqual({ index: false, follow: true });
  });
});

describe('breadcrumbJsonLd', () => {
  it('positions et adresses absolues', () => {
    const d = breadcrumbJsonLd([{ name: 'Accueil', path: '/' }, { name: 'Boutique', path: '/shop' }, { name: 'Sandales', path: '/categorie/sandales' }]);
    expect(d['@type']).toBe('BreadcrumbList');
    expect(d.itemListElement.map((i) => [i.position, i.item])).toEqual([[1, SITE.url], [2, `${SITE.url}/shop`], [3, `${SITE.url}/categorie/sandales`]]);
  });
});
