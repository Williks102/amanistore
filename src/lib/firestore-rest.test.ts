import { describe, it, expect } from 'vitest';
import { CollectionUnavailableError, fetchCatalogStrict, fetchCollectionStrict, fetchShoeById, fromFirestoreFields, fromFirestoreValue, ShoeUnavailableError } from './firestore-rest';
import { vi } from 'vitest';

describe('conversion des valeurs Firestore (REST)', () => {
  it('types simples', () => {
    expect(fromFirestoreValue({ stringValue: 'Escarpin' })).toBe('Escarpin');
    expect(fromFirestoreValue({ integerValue: '65000' })).toBe(65000);
    expect(fromFirestoreValue({ doubleValue: 37.5 })).toBe(37.5);
    expect(fromFirestoreValue({ booleanValue: true })).toBe(true);
    expect(fromFirestoreValue({ nullValue: null })).toBeNull();
    expect(fromFirestoreValue({ timestampValue: '2026-01-01T00:00:00Z' })).toBe('2026-01-01T00:00:00Z');
  });

  it('tableaux, objets imbriqués et tableaux vides', () => {
    const fields = {
      name: { stringValue: 'Ballerine' },
      price: { integerValue: '60000' },
      availableSizes: { arrayValue: { values: [{ integerValue: '38' }, { integerValue: '39' }] } },
      availableColors: { arrayValue: { values: [{ mapValue: { fields: { name: { stringValue: 'Noir' }, hex: { stringValue: '#000' } } } }] } },
      detailImages: { arrayValue: {} },
      stock: { mapValue: { fields: { '38': { integerValue: '2' } } } },
      featured: { booleanValue: false },
    };
    expect(fromFirestoreFields(fields)).toEqual({
      name: 'Ballerine',
      price: 60000,
      availableSizes: [38, 39],
      availableColors: [{ name: 'Noir', hex: '#000' }],
      detailImages: [],
      stock: { '38': 2 },
      featured: false,
    });
  });

  it('valeur inconnue => undefined', () => {
    expect(fromFirestoreValue({} as never)).toBeUndefined();
  });
});

describe('lecture d’un produit: panne ≠ introuvable', () => {
  const doc = { name: 'projects/p/databases/(default)/documents/shoes/abc', fields: { name: { stringValue: 'Escarpin' }, price: { integerValue: '65000' } } };
  const ok = () => ({ ok: true, status: 200, json: async () => doc }) as Response;
  const status = (code: number) => ({ ok: false, status: code, json: async () => ({}) }) as Response;

  it('produit trouvé', async () => {
    const f = vi.fn(async () => ok());
    expect(await fetchShoeById('abc', f as unknown as typeof fetch)).toMatchObject({ id: 'abc', name: 'Escarpin', price: 65000 });
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('404: introuvable (null), sans nouvelle tentative', async () => {
    const f = vi.fn(async () => status(404));
    expect(await fetchShoeById('abc', f as unknown as typeof fetch)).toBeNull();
    expect(f).toHaveBeenCalledTimes(1);
  });

  it('identifiant invalide: null sans appel réseau', async () => {
    const f = vi.fn();
    expect(await fetchShoeById('../etc/passwd', f as unknown as typeof fetch)).toBeNull();
    expect(await fetchShoeById('', f as unknown as typeof fetch)).toBeNull();
    expect(f).not.toHaveBeenCalled();
  });

  it('coupure réseau passagère: une nouvelle tentative réussit (ECONNRESET constaté en production)', async () => {
    const f = vi.fn().mockRejectedValueOnce(new TypeError('fetch failed')).mockResolvedValueOnce(ok());
    expect(await fetchShoeById('abc', f as unknown as typeof fetch)).toMatchObject({ id: 'abc' });
    expect(f).toHaveBeenCalledTimes(2);
  });

  it('panne persistante (réseau ou 5xx): erreur, jamais un faux « introuvable »', async () => {
    const down = vi.fn(async () => { throw new TypeError('fetch failed'); });
    await expect(fetchShoeById('abc', down as unknown as typeof fetch)).rejects.toBeInstanceOf(ShoeUnavailableError);
    expect(down).toHaveBeenCalledTimes(2);
    const server = vi.fn(async () => status(503));
    await expect(fetchShoeById('abc', server as unknown as typeof fetch)).rejects.toThrow(/HTTP 503/);
  });

  it('accès refusé (4xx autre que 404): erreur visible, sans insister', async () => {
    const f = vi.fn(async () => status(403));
    await expect(fetchShoeById('abc', f as unknown as typeof fetch)).rejects.toThrow(/HTTP 403/);
    expect(f).toHaveBeenCalledTimes(1);
  });
});

describe('lectures de listes strictes (rendu serveur de l’accueil et de la boutique)', () => {
  const doc = (id: string, fields: Record<string, unknown>) => ({ name: `projects/p/databases/(default)/documents/shoes/${id}`, fields });
  const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body }) as Response;
  const fail = (status: number) => ({ ok: false, status, json: async () => ({}) }) as Response;

  it('lit les documents avec leur identifiant, en suivant la pagination', async () => {
    const calls: string[] = [];
    const impl = vi.fn(async (url: string) => {
      calls.push(url);
      return url.includes('pageToken=T2')
        ? ok({ documents: [doc('b', { name: { stringValue: 'B' } })] })
        : ok({ documents: [doc('a', { name: { stringValue: 'A' } })], nextPageToken: 'T2' });
    });
    const list = await fetchCollectionStrict<{ id: string; name: string }>('shoes', 60, impl as any);
    expect(list.map((d) => [d.id, d.name])).toEqual([['a', 'A'], ['b', 'B']]);
    expect(calls).toHaveLength(2);
  });
  it('collection vide: liste vide (ce n’est pas une panne)', async () => {
    expect(await fetchCollectionStrict('categories', 60, (async () => ok({})) as any)).toEqual([]);
  });
  it('panne passagère: une nouvelle tentative; panne durable ou accès refusé: erreur, jamais une liste vide', async () => {
    let n = 0;
    const flaky = vi.fn(async () => (++n === 1 ? fail(503) : ok({ documents: [doc('a', {})] })));
    expect((await fetchCollectionStrict('shoes', 60, flaky as any)).map((d) => d.id)).toEqual(['a']);
    await expect(fetchCollectionStrict('shoes', 60, (async () => fail(500)) as any)).rejects.toBeInstanceOf(CollectionUnavailableError);
    const denied = vi.fn(async () => fail(403));
    await expect(fetchCollectionStrict('shoes', 60, denied as any)).rejects.toThrow(/HTTP 403/);
    expect(denied).toHaveBeenCalledTimes(1); // 4xx: pas de nouvel essai
    await expect(fetchCollectionStrict('shoes', 60, (async () => { throw new TypeError('fetch failed'); }) as any)).rejects.toThrow(/TypeError/);
  });
  it('une page de la liste en panne fait échouer toute la lecture (pas de liste tronquée)', async () => {
    const impl = vi.fn(async (url: string) => (url.includes('pageToken') ? fail(500) : ok({ documents: [doc('a', {})], nextPageToken: 'T2' })));
    await expect(fetchCollectionStrict('shoes', 60, impl as any)).rejects.toBeInstanceOf(CollectionUnavailableError);
  });
  it('catalogue: produits du plus récent au plus ancien, et une liste manquante fait tout échouer', async () => {
    const impl = vi.fn(async (url: string) => {
      if (url.includes('/shoes')) return ok({ documents: [doc('vieux', { createdAt: { stringValue: '2026-01-01T00:00:00Z' } }), doc('neuf', { createdAt: { stringValue: '2026-06-01T00:00:00Z' } })] });
      return ok({});
    });
    const snap = await fetchCatalogStrict(60, impl as any);
    expect(snap.shoes.map((s) => s.id)).toEqual(['neuf', 'vieux']);
    expect(snap.categories).toEqual([]);
    const half = vi.fn(async (url: string) => (url.includes('/collections') ? fail(500) : ok({})));
    await expect(fetchCatalogStrict(60, half as any)).rejects.toBeInstanceOf(CollectionUnavailableError);
  });
});
