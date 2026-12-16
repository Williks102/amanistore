import type { Metadata } from 'next';
import { SITE } from '@/lib/site';

/**
 * Métadonnées d'une page publique: titre, description, adresse canonique (la seule adresse que Google doit retenir,
 * même si la page est ouverte avec des paramètres) et aperçus de partage.
 */
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: SITE.name, type: 'website', locale: 'fr_FR' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/** Données structurées de la boutique (Organization): nom, adresse du site, logo, réseaux et contact WhatsApp. */
export function organizationJsonLd() {
  const sameAs = [SITE.facebookUrl, SITE.instagramUrl].filter(Boolean);
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/icon.svg`,
    description: SITE.seo.homeDescription,
    ...(sameAs.length ? { sameAs } : {}),
    areaServed: { '@type': 'City', name: 'Abidjan' },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: `+${SITE.whatsappNumber}`,
      availableLanguage: 'fr',
    },
  };
}

/** Sérialise des données structurées pour une balise <script>: « < » est échappé (aucune fermeture de balise possible). */
export const jsonLdString = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c');

const clip = (text: string, max: number): string => (text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`);

/** Prix à la française avec espaces insécables (« 45 000 XOF » ne se coupe jamais en fin de ligne). */
const xof = (n: number): string => `${Math.round(n).toLocaleString('fr-FR').replace(/\s/g, '\u00a0')}\u00a0XOF`;

/** Phrase factuelle sous le titre d'une catégorie (uniquement des chiffres du catalogue, pas de texte de remplissage). */
export function categoryIntro(name: string, count: number, minPrice: number | null): string {
  if (count === 0) return `Aucun modèle de ${name.toLowerCase()} pour le moment. Revenez bientôt, de nouveaux articles arrivent.`;
  const models = `${count} modèle${count > 1 ? 's' : ''} de ${name.toLowerCase()}`;
  return minPrice !== null ? `${models}, à partir de ${xof(minPrice)}.` : `${models}.`;
}

/**
 * Métadonnées d'une page de catégorie. Une catégorie sans modèle n'est pas indexée (page quasi vide), mais reste
 * accessible: ce n'est pas une panne, ni une erreur.
 */
export function categoryMetadata({ name, count, minPrice, path }: { name: string; count: number; minPrice: number | null; path: string }): Metadata {
  const title = clip(`${name} à Abidjan — ${SITE.name}`, 65);
  const description = clip(
    `${categoryIntro(name, count, minPrice)} Chez ${SITE.name}, à Abidjan: commande en ligne ou sur WhatsApp, livraison à votre adresse.`,
    160
  );
  return { ...pageMetadata({ title, description, path }), ...(count === 0 ? { robots: { index: false, follow: true } } : {}) };
}

/** Fil d'Ariane pour Google (Accueil › Boutique › Catégorie…). Les adresses sont relatives au site. */
export function breadcrumbJsonLd(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: `${SITE.url}${item.path === '/' ? '' : item.path}` })),
  };
}
