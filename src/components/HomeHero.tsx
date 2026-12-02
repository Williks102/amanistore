import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { SITE, whatsappLink } from '@/lib/site';

/**
 * Premier écran de l'accueil: une grande photo sur toute la largeur, une phrase d'accueil en italique et une
 * seule action principale (la boutique). Le texte est écrit (net, lisible par les lecteurs d'écran), jamais incrusté
 * dans l'image; un voile sombre garantit sa lisibilité sur n'importe quelle photo, et le fond sombre le garde lisible
 * même si l'image ne se charge pas. La commande par WhatsApp reste à portée, en lien discret.
 */
export function HomeHero({ image, loading }: { image: { url: string; name: string } | null; loading: boolean }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[min(calc(100svh-4rem),46rem)] items-end overflow-hidden bg-foreground"
    >
      {image ? (
        <Image src={image.url} alt="" fill priority sizes="100vw" className="object-cover" />
      ) : loading ? (
        <div aria-hidden="true" className="absolute inset-0 animate-pulse bg-foreground" />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-primary/60 to-foreground" />
      )}
      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/40" />

      <div className="container relative mx-auto px-4 pb-10 pt-28 text-center text-white md:pb-16">
        <h1 id="hero-title" className="mx-auto max-w-3xl font-headline text-3xl font-medium italic leading-tight sm:text-4xl md:text-5xl">
          {SITE.tagline}
        </h1>
        <p className="mt-3 text-base text-white md:text-lg">{SITE.subtitle}</p>
        <div className="mt-6 flex flex-col items-center gap-1">
          <Button asChild size="lg" className="rounded-full px-8 uppercase tracking-wide">
            <Link href="/shop">Découvrir la boutique</Link>
          </Button>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 px-3 text-sm text-white underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <WhatsAppIcon className="h-4 w-4" />
            Commander sur WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
