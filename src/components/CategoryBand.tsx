import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HOME_BAND_SIZE, type HomeTile } from '@/lib/home-tiles';
import { Skeleton } from '@/components/ui/skeleton';

// Colonnes dès 768 px; sur téléphone, 1 par ligne (jusqu'à 3 vignettes) ou 2 par ligne (4 vignettes, pour ne pas allonger la page).
const COLUMNS: Record<number, string> = { 1: 'md:grid-cols-1', 2: 'md:grid-cols-2', 3: 'md:grid-cols-3', 4: 'grid-cols-2 md:grid-cols-4' };

/**
 * Grande bande de catégories sous le héros: des vignettes pleine largeur (une par ligne sur téléphone, trois côte à côte
 * ensuite), un titre en italique et « Découvrir » souligné. Chaque vignette est un vrai lien en entier. Le voile sombre
 * garde le texte lisible sur n'importe quelle photo, et le fond sombre aussi sans photo.
 */
export function CategoryBand({ tiles, loading = false }: { tiles: HomeTile[]; loading?: boolean }) {
  if (loading) {
    return (
      <div aria-busy="true" className="grid grid-cols-1 md:grid-cols-3">
        {[0, 1, 2].map((i) => <Skeleton key={i} className="h-44 rounded-none md:h-56" />)}
      </div>
    );
  }
  const items = tiles.slice(0, HOME_BAND_SIZE);
  const compact = items.length >= 4; // 4 vignettes: plus étroites, titre plus petit
  if (items.length === 0) return null;
  return (
    <section aria-label="Catégories">
      <ul className={`grid ${items.length >= 4 ? '' : 'grid-cols-1'} ${COLUMNS[Math.min(items.length, 4)]}`}>
        {items.map((tile) => (
          <li key={tile.id}>
            <Link
              href={tile.href}
              className={`group relative flex items-end overflow-hidden bg-foreground focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-ring ${compact ? 'min-h-40 md:min-h-56' : 'min-h-44 md:min-h-56'}`}
            >
              {tile.imageUrl ? (
                <Image
                  src={tile.imageUrl}
                  alt=""
                  fill
                  sizes={compact ? '(min-width: 768px) 25vw, 50vw' : '(min-width: 768px) 34vw, 100vw'}
                  className="object-cover transition-transform duration-200 motion-reduce:transition-none group-hover:scale-105"
                />
              ) : (
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-primary/60 to-foreground" />
              )}
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/70 to-black/50" />
              <span className={`relative w-full text-white ${compact ? 'p-3 sm:p-4 md:p-5' : 'p-5 md:p-6'}`}>
                <span className={`block break-words font-headline font-medium italic leading-tight ${compact ? 'text-xl md:text-2xl' : 'text-2xl md:text-3xl'}`}>{tile.name}</span>
                <span className="mt-2 inline-flex min-h-11 items-center gap-2 border-b border-white/80 text-sm">
                  Découvrir
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  {tile.count ? <span className="sr-only">{tile.count} modèle{tile.count > 1 ? 's' : ''}</span> : null}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
