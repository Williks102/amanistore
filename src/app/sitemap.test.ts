import { describe, it, expect, vi, afterEach } from 'vitest';
import sitemap from './sitemap';
import robots from './robots';

const doc = (id: string, price: number) => ({
  name: `projects/p/databases/(default)/documents/shoes/${id}`,
  fields: { name: { stringValue: id }, price: { integerValue: String(price) }, createdAt: { stringValue: '2026-05-01T10:00:00.000Z' } },
});

afterEach(() => vi.unstubAllGlobals());

describe('sitemap et robots', () => {
  it('liste les pages et les produits affichables seulement (prix valide)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ documents: [doc('bon1', 65000), doc('absurde', 7000022), doc('bon2', 55000)] }) })));
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toContain('https://amanis.vercel.app');
    expect(urls).toContain('https://amanis.vercel.app/shop');
    expect(urls).toContain('https://amanis.vercel.app/produit/bon1');
    expect(urls).toContain('https://amanis.vercel.app/produit/bon2');
    expect(urls).not.toContain('https://amanis.vercel.app/produit/absurde');
  });

  it('ajoute une page par catégorie qui a au moins un modèle affichable, avec son adresse lisible', async () => {
    const withCat = (id: string, price: number, cat: string) => ({ ...doc(id, price), fields: { ...doc(id, price).fields, categoryId: { stringValue: cat } } });
    const category = (id: string, name: string) => ({ name: `projects/p/databases/(default)/documents/categories/${id}`, fields: { name: { stringValue: name } } });
    vi.stubGlobal('fetch', vi.fn(async (url: string) => ({
      ok: true,
      json: async () => ({
        documents: String(url).includes('/categories')
          ? [category('c1', 'Sandales'), category('c2', 'Sacs à main'), category('c3', 'Vide'), category('c4', 'Prix absurde')]
          : [withCat('a', 65000, 'c1'), withCat('b', 40000, 'c2'), withCat('c', 7000022, 'c4')],
      }),
    })));
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toContain('https://amanis.vercel.app/categorie/sandales');
    expect(urls).toContain('https://amanis.vercel.app/categorie/sacs-a-main');
    expect(urls).not.toContain('https://amanis.vercel.app/categorie/vide');          // catégorie sans modèle
    expect(urls).not.toContain('https://amanis.vercel.app/categorie/prix-absurde'); // seul modèle masqué
  });

  it('si la liste des catégories est injoignable, les produits restent publiés (sans pages de catégorie)', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (String(url).includes('/categories')) return { ok: false, status: 500, json: async () => ({}) };
      return { ok: true, json: async () => ({ documents: [doc('bon1', 65000)] }) };
    }));
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toContain('https://amanis.vercel.app/produit/bon1');
    expect(urls.some((u) => u.includes('/categorie/'))).toBe(false);
  });

  it('si Firestore ne répond pas, les pages principales restent publiées', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('réseau'); }));
    const urls = (await sitemap()).map((e) => e.url);
    expect(urls).toEqual(['https://amanis.vercel.app', 'https://amanis.vercel.app/shop', 'https://amanis.vercel.app/contact']);
  });

  it('robots: interdit les pages privées et annonce le sitemap', () => {
    const r = robots();
    const rule = Array.isArray(r.rules) ? r.rules[0] : r.rules;
    expect(rule.disallow).toEqual(expect.arrayContaining(['/admin', '/dashboard', '/order-confirmation', '/validate-delivery']));
    expect(r.sitemap).toBe('https://amanis.vercel.app/sitemap.xml');
  });
});
