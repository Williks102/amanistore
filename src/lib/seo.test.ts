import { describe, expect, it } from 'vitest';
import { jsonLdString, organizationJsonLd, pageMetadata } from './seo';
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
