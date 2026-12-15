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
