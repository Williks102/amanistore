'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Loader2 } from 'lucide-react';
import type { Category, Collection } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { updateCollection, uploadImage } from '@/app/actions';
import { getIdToken } from '@/lib/get-id-token';

type Props = {
  collection: Collection | null;
  categories: Category[];
  onClose: () => void;
  onSaved: () => void | Promise<void>;
};

/** Modifier une collection: nom, image (facultative: sans nouveau fichier, l'actuelle reste) et catégories associées. */
export function EditCollectionDialog({ collection, categories, onClose, onSaved }: Props) {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (collection) {
      setName(collection.name);
      setCategoryIds(collection.categoryIds ?? []);
      setFile(null);
    }
  }, [collection]);

  if (!collection) return null;

  const save = async () => {
    if (name.trim().length < 2) {
      toast({ title: 'Nom trop court', description: 'Le nom doit faire au moins 2 caractères.', variant: 'destructive' });
      return;
    }
    setBusy(true);
    try {
      const token = await getIdToken();
      const changes: { name: string; categoryIds: string[]; imageUrl?: string } = { name, categoryIds };
      if (file) {
        const formData = new FormData();
        formData.append('image', file);
        const upload = await uploadImage(token, formData);
        if (upload.error || !upload.secure_url) {
          toast({ title: 'Échec de l’envoi de l’image', description: upload.error, variant: 'destructive' });
          return;
        }
        changes.imageUrl = upload.secure_url;
      }
      const result = await updateCollection(token, collection.id, changes);
      if (!result.success) {
        toast({ title: 'Enregistrement impossible', description: result.error, variant: 'destructive' });
        return;
      }
      toast({ title: 'Collection modifiée', description: name.trim() });
      onClose();
      await onSaved();
    } catch (error: any) {
      toast({ title: 'Erreur', description: error?.message ?? 'Opération impossible.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[90vh] flex-col sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Modifier la collection</DialogTitle>
          <DialogDescription>Le nom, l’image et les catégories associées. « À l’accueil » se règle depuis la liste.</DialogDescription>
        </DialogHeader>
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
          <div className="space-y-2">
            <Label htmlFor="edit-col-name">Nom</Label>
            <Input id="edit-col-name" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-col-image">Image</Label>
            {collection.imageUrl && !file && (
              <div className="relative h-24 w-full overflow-hidden rounded-md bg-secondary">
                <Image src={collection.imageUrl} alt={`Image actuelle de ${collection.name}`} fill sizes="480px" className="object-cover" />
              </div>
            )}
            <Input id="edit-col-image" type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <p className="text-sm text-muted-foreground">{file ? `Nouvelle image: ${file.name}` : 'Laissez vide pour garder l’image actuelle.'}</p>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Catégories associées</legend>
            <ul className="space-y-1 rounded-md border p-3">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
                    <input
                      type="checkbox"
                      className="h-5 w-5 accent-primary"
                      checked={categoryIds.includes(cat.id)}
                      onChange={(e) => setCategoryIds((prev) => (e.target.checked ? [...prev, cat.id] : prev.filter((id) => id !== cat.id)))}
                    />
                    {cat.name}
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
          <Button type="button" disabled={busy} onClick={save}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Enregistrer'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
