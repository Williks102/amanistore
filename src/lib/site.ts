/** Informations publiques de la boutique, au même endroit (accueil, pied de page, fiche produit, aperçu de partage). */
export const SITE = {
  name: "Amani's",
  /** Adresse publique du site (liens d'aperçu WhatsApp/Facebook). Surchargeable par NEXT_PUBLIC_SITE_URL (domaine personnalisé). */
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'https://amanis.vercel.app').replace(/\/+$/, ''),
  tagline: 'Des chaussures raffinées, soigneusement sélectionnées pour vous.',
  subtitle: 'Qualité et style à vos pieds.',
  /** Numéro WhatsApp de la boutique, au format international sans « + ». */
  whatsappNumber: '2250172698282',
  facebookUrl: 'https://www.facebook.com/bijoux.Amani.S',
  instagramUrl: 'https://www.instagram.com/amanis.ci/',
  /**
   * Titres et descriptions pour Google (une page = un titre et une description à elle, sinon Google ne les distingue pas).
   * Titre: environ 60 caractères au plus; description: environ 155. Villes: celles des boutiques de la page Contact.
   */
  seo: {
    homeTitle: "Amani's — Chaussures, sacs et bijoux à Abidjan",
    homeDescription: "Chaussures, sacs et bijoux soigneusement sélectionnés, à Abidjan. Commandez en ligne ou sur WhatsApp, livraison à votre adresse.",
    shopTitle: "Boutique — chaussures, sacs et bijoux | Amani's",
    shopDescription: "Toute la boutique Amani's: filtrez par catégorie, pointure, couleur et prix. Commande en ligne ou sur WhatsApp.",
    contactTitle: "Contact et boutiques à Abidjan | Amani's",
    contactDescription: "Une question, un conseil de pointure ? Écrivez-nous sur WhatsApp ou par le formulaire, ou passez dans l'une de nos boutiques à Abidjan.",
  },
} as const;

/** Lien WhatsApp vers la boutique, avec un message prérempli facultatif. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${SITE.whatsappNumber}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
