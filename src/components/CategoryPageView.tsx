'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import ShoeShowcase from '@/components/ShoeShowcase';
import { Button } from '@/components/ui/button';
import { categoryPath } from '@/lib/category-slug';
import { categoryIntro } from '@/lib/seo';
import type { Category, Shoe } from '@/lib/types';

type Props = {
  category: Category;
  /** Toutes les catégories (menu et liens vers les autres pages). */
  categories: Category[];
  /** Nombre de modèles affichables par catégorie (une catégorie vide n'a pas de lien). */
  counts: Record<string, number>;
  shoes: Shoe[];
  minPrice: number | null;
};

/** Page d'une catégorie: fil d'Ariane, titre, phrase factuelle, produits (déjà dans le HTML) et liens vers les autres catégories. */
export function CategoryPageView({ category, categories, counts, shoes, minPrice }: Props) {
  const router = useRouter();
  const others = categories.filter((c) => c.id !== category.id && (counts[c.id] ?? 0) > 0);
  const crumb = 'inline-flex min-h-11 items-center hover:text-primary hover:underline underline-offset-4';

  return (
    <div className="flex min-h-screen flex-col">
      <Header categories={categories} onToggleSidebar={() => router.push('/shop?search=1')} />
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-6 md:py-8">
          <nav aria-label="Fil d'Ariane" className="mb-2 text-sm text-muted-foreground">
            <ol className="flex flex-wrap items-center gap-x-2">
              <li><Link href="/" className={crumb}>Accueil</Link></li>
              <li aria-hidden="true">›</li>
              <li><Link href="/shop" className={crumb}>Boutique</Link></li>
              <li aria-hidden="true">›</li>
              <li aria-current="page" className="font-medium text-foreground">{category.name}</li>
            </ol>
          </nav>

          <h1 className="font-headline text-3xl font-bold md:text-4xl">{category.name}</h1>
          <p className="mt-1 text-muted-foreground">{categoryIntro(category.name, shoes.length, minPrice)}</p>

          <div className="mt-6">
            {shoes.length > 0 ? (
              <ShoeShowcase shoes={shoes} columns="two-up" />
            ) : (
              <div className="rounded-2xl bg-secondary p-8 text-center">
                <p className="text-lg font-semibold">Aucun modèle pour le moment</p>
                <p className="mt-1 text-muted-foreground">De nouveaux articles arrivent. Découvrez le reste de la boutique en attendant.</p>
                <Button asChild className="mt-4"><Link href="/shop">Voir la boutique</Link></Button>
              </div>
            )}
          </div>

          {others.length > 0 && (
            <section aria-labelledby="autres-categories" className="mt-12">
              <h2 id="autres-categories" className="font-headline text-xl font-bold md:text-2xl">Autres catégories</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {others.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={categoryPath(c, categories)}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-input bg-background px-4 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {c.name}
                      <span className="text-muted-foreground">{counts[c.id]}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
