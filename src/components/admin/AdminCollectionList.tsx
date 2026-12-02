'use client';

import { Shapes, Trash2 } from 'lucide-react';
import { HOME_BAND_SIZE } from '@/lib/home-tiles';
import type { Category, Collection } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { EmptyState } from '@/components/EmptyState';

type Props = {
  collections: Collection[];
  categories: Category[];
  onToggleHome: (collection: Collection) => void;
  onEdit: (collection: Collection) => void;
  onDelete: (id: string) => void;
};

/** Collections: une carte par collection (lisible dès 320 px), avec le choix « à l'accueil » (3 au plus). */
export function AdminCollectionList({ collections, categories, onToggleHome, onEdit, onDelete }: Props) {
  if (collections.length === 0) {
    return <EmptyState icon={<Shapes className="h-8 w-8" />} title="Aucune collection" hint="Ajoutez-en une avec le formulaire." />;
  }
  const onHome = collections.filter((c) => c.featured).length;
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        À l’accueil: <strong>{onHome}</strong> sur {HOME_BAND_SIZE}. Ces collections forment la grande bande sous la photo d’accueil; sans choix, ce sont les {HOME_BAND_SIZE} catégories les mieux fournies.
      </p>
      <ul className="space-y-3">
        {collections.map((col) => {
          const names = (col.categoryIds ?? []).map((id) => categories.find((c) => c.id === id)?.name).filter(Boolean) as string[];
          return (
            <li key={col.id} className="rounded-lg border p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-words text-base font-semibold">{col.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {names.length === 0 ? 'Aucune catégorie associée' : names.length > 4 ? `${names.slice(0, 4).join(', ')}… (${names.length})` : names.join(', ')}
                  </p>
                </div>
                {col.featured && <Badge className="shrink-0">À l’accueil</Badge>}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button variant="outline" size="sm" onClick={() => onEdit(col)} aria-label={`Modifier la collection ${col.name}`}>Modifier</Button>
                <Button variant="outline" size="sm" onClick={() => onToggleHome(col)}>
                  {col.featured ? 'Retirer de l’accueil' : 'Mettre à l’accueil'}
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label={`Supprimer la collection ${col.name}`}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Supprimer « {col.name} » ?</AlertDialogTitle>
                      <AlertDialogDescription>La suppression d’une collection est irréversible.</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Annuler</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDelete(col.id)}>Supprimer</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
