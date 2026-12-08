'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Pencil, Plus, Smile, Trash2, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { compressImage, prepareIcon } from '@/lib/image';
import { DrinkIcon } from '@/components/ui/drink-icon';

interface Drink {
  id: string;
  name: string;
  emoji: string;
  iconUrl: string | null;
  imageUrl: string | null;
  points: number;
  active: boolean;
  order: number;
  logCount: number;
}

type Form = { name: string; emoji: string; points: string };
const EMPTY_FORM: Form = { name: '', emoji: '🍺', points: '1' };

async function readError(res: Response, fallback: string) {
  const data = await res.json().catch(() => ({}));
  return data.error || fallback;
}

type ImageKind = 'icon' | 'photo';

async function uploadImage(drinkId: string, file: File, kind: ImageKind) {
  const form = new FormData();
  form.append('image', kind === 'icon' ? await prepareIcon(file) : await compressImage(file, 1000, 0.85));
  return fetch(`/api/drinks/${drinkId}/image?kind=${kind}`, { method: 'POST', body: form });
}

function DrinkFields({ form, setForm, idPrefix }: { form: Form; setForm: (f: Form) => void; idPrefix: string }) {
  return (
    <div className="grid grid-cols-[1fr_4.5rem_5rem] gap-2">
      <div>
        <Label htmlFor={`${idPrefix}-name`} className="text-xs text-muted-foreground">Name</Label>
        <Input
          id={`${idPrefix}-name`}
          value={form.name}
          maxLength={40}
          placeholder="e.g. Pint"
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-emoji`} className="text-xs text-muted-foreground">Emoji</Label>
        <Input
          id={`${idPrefix}-emoji`}
          value={form.emoji}
          maxLength={16}
          className="text-center text-xl"
          onChange={(e) => setForm({ ...form, emoji: e.target.value })}
        />
      </div>
      <div>
        <Label htmlFor={`${idPrefix}-points`} className="text-xs text-muted-foreground">Points</Label>
        <Input
          id={`${idPrefix}-points`}
          type="number"
          inputMode="numeric"
          min={0}
          max={1000}
          value={form.points}
          onChange={(e) => setForm({ ...form, points: e.target.value })}
        />
      </div>
    </div>
  );
}

export function DrinkManagement() {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const [newDrink, setNewDrink] = useState<Form>(EMPTY_FORM);
  const [newImage, setNewImage] = useState<File | null>(null);
  const [newPreview, setNewPreview] = useState<string | null>(null);
  const newImageInput = useRef<HTMLInputElement>(null);
  const [newIcon, setNewIcon] = useState<File | null>(null);
  const [newIconPreview, setNewIconPreview] = useState<string | null>(null);
  const newIconInput = useRef<HTMLInputElement>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Form>(EMPTY_FORM);

  const imageInput = useRef<HTMLInputElement>(null);
  const [imageTarget, setImageTarget] = useState<{ id: string; kind: ImageKind } | null>(null);

  useEffect(() => {
    fetchDrinks();
  }, []);

  const fetchDrinks = async () => {
    try {
      const res = await fetch('/api/drinks?all=1');
      if (res.ok) setDrinks(await res.json());
      else toast.error(await readError(res, 'Failed to load drinks'));
    } catch {
      toast.error('Failed to load drinks');
    } finally {
      setLoading(false);
    }
  };

  const createDrink = async () => {
    setBusy('new');
    try {
      const res = await fetch('/api/drinks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newDrink, points: Number(newDrink.points) }),
      });
      if (!res.ok) {
        toast.error(await readError(res, 'Failed to create drink'));
        return;
      }
      const drink = await res.json();
      if (newIcon) {
        const up = await uploadImage(drink.id, newIcon, 'icon');
        if (!up.ok) toast.error(await readError(up, 'Drink created, but the icon failed'));
      }
      if (newImage) {
        const up = await uploadImage(drink.id, newImage, 'photo');
        if (!up.ok) toast.error(await readError(up, 'Drink created, but the photo failed'));
      }
      toast.success(`${newDrink.name} added`);
      setNewDrink(EMPTY_FORM);
      setNewImage(null);
      setNewPreview(null);
      setNewIcon(null);
      setNewIconPreview(null);
      fetchDrinks();
    } catch {
      toast.error('Network error');
    } finally {
      setBusy(null);
    }
  };

  const patchDrink = async (id: string, data: Record<string, unknown>, success: string) => {
    setBusy(id);
    try {
      const res = await fetch(`/api/drinks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        toast.error(await readError(res, 'Failed to update drink'));
        return false;
      }
      toast.success(success);
      await fetchDrinks();
      return true;
    } catch {
      toast.error('Network error');
      return false;
    } finally {
      setBusy(null);
    }
  };

  const startEdit = (drink: Drink) => {
    setEditingId(drink.id);
    setEditForm({ name: drink.name, emoji: drink.emoji, points: String(drink.points) });
  };

  const saveEdit = async (drink: Drink) => {
    const ok = await patchDrink(
      drink.id,
      { name: editForm.name, emoji: editForm.emoji, points: Number(editForm.points) },
      'Drink saved'
    );
    if (ok) setEditingId(null);
  };

  const deleteDrink = async (drink: Drink) => {
    if (!confirm(`Delete "${drink.name}" for good?`)) return;
    setBusy(drink.id);
    try {
      const res = await fetch(`/api/drinks/${drink.id}`, { method: 'DELETE' });
      if (!res.ok) {
        toast.error(await readError(res, 'Failed to delete drink'));
        return;
      }
      toast.success(`${drink.name} deleted`);
      fetchDrinks();
    } finally {
      setBusy(null);
    }
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= drinks.length) return;
    const next = [...drinks];
    [next[index], next[target]] = [next[target], next[index]];
    setDrinks(next);
    const res = await fetch('/api/drinks/reorder', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: next.map((d) => d.id) }),
    });
    if (!res.ok) {
      toast.error('Failed to save order');
      fetchDrinks();
    }
  };

  const pickImage = (drinkId: string, kind: ImageKind) => {
    setImageTarget({ id: drinkId, kind });
    setTimeout(() => imageInput.current?.click(), 0);
  };

  const onImageChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !imageTarget) return;
    setBusy(imageTarget.id);
    try {
      const res = await uploadImage(imageTarget.id, file, imageTarget.kind);
      if (!res.ok) toast.error(await readError(res, 'Upload failed'));
      else {
        toast.success(imageTarget.kind === 'icon' ? 'Icon updated' : 'Button photo updated');
        fetchDrinks();
      }
    } finally {
      setBusy(null);
      setImageTarget(null);
    }
  };

  const removeImage = async (drink: Drink, kind: ImageKind) => {
    setBusy(drink.id);
    try {
      const res = await fetch(`/api/drinks/${drink.id}/image?kind=${kind}`, { method: 'DELETE' });
      if (!res.ok) toast.error(await readError(res, 'Failed to remove image'));
      else fetchDrinks();
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return <div className="text-center text-muted-foreground">Loading drinks...</div>;
  }

  return (
    <div className="space-y-6">
      <input
        ref={imageInput}
        type="file"
        accept={imageTarget?.kind === 'icon' ? 'image/png,image/webp,image/*' : 'image/*'}
        className="hidden"
        onChange={onImageChosen}
      />
      <input
        ref={newIconInput}
        type="file"
        accept="image/png,image/webp,image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) {
            setNewIcon(f);
            setNewIconPreview(URL.createObjectURL(f));
          }
        }}
      />
      <input
        ref={newImageInput}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = '';
          if (f) {
            setNewImage(f);
            setNewPreview(URL.createObjectURL(f));
          }
        }}
      />

      {/* New drink */}
      <div className="glass-panel neon-border p-4 space-y-3">
        <h3 className="flex items-center gap-2 font-semibold">
          <Plus className="h-4 w-4 text-cyan-300" /> New drink button
        </h3>
        <DrinkFields form={newDrink} setForm={setNewDrink} idPrefix="new" />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => newIconInput.current?.click()}
            className="relative flex h-16 w-16 shrink-0 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-xl border border-dashed border-cyan-400/40 bg-cyan-500/5 text-cyan-200 hover:bg-cyan-500/10"
            title="Icon (PNG) instead of the emoji"
          >
            {newIconPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={newIconPreview} alt="" className="h-12 w-12 object-contain" />
            ) : (
              <>
                <Smile className="h-5 w-5" />
                <span className="text-[9px] uppercase tracking-wider">Icon</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => newImageInput.current?.click()}
            className="relative flex h-16 w-16 shrink-0 flex-col items-center justify-center gap-0.5 overflow-hidden rounded-xl border border-dashed border-violet-400/40 bg-violet-500/5 text-violet-200 hover:bg-violet-500/10"
            title="Photo that fills the whole button"
          >
            {newPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={newPreview} alt="" className="h-full w-full object-cover" />
            ) : (
              <>
                <ImagePlus className="h-5 w-5" />
                <span className="text-[9px] uppercase tracking-wider">Photo</span>
              </>
            )}
          </button>
          <div className="flex-1 text-[11px] leading-snug text-muted-foreground">
            {newIcon || newImage ? (
              <button
                className="underline"
                onClick={() => {
                  setNewImage(null);
                  setNewPreview(null);
                  setNewIcon(null);
                  setNewIconPreview(null);
                }}
              >
                Clear images
              </button>
            ) : (
              'Optional: a PNG icon instead of the emoji, and/or a photo for the button.'
            )}
          </div>
          <Button onClick={createDrink} disabled={busy === 'new' || !newDrink.name.trim()}>
            {busy === 'new' ? 'Adding...' : 'Add'}
          </Button>
        </div>
      </div>

      {/* Existing drinks */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Buttons ({drinks.length})
        </h3>
        {drinks.length === 0 && <p className="glass-card text-center text-muted-foreground">No drinks yet.</p>}

        {drinks.map((drink, index) => {
          const editing = editingId === drink.id;
          const isBusy = busy === drink.id;
          return (
            <div key={drink.id} className={cn('glass-card space-y-3', !drink.active && 'opacity-60')}>
              <div className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] flex items-center justify-center">
                  {drink.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={drink.imageUrl} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <DrinkIcon drink={drink} className="h-10 w-10 text-3xl" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {drink.name}{' '}
                    {!drink.active && (
                      <span className="status-pill ml-1 bg-white/10 text-muted-foreground">hidden</span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    <span className="font-semibold text-violet-200">{drink.points} pts</span> · logged {drink.logCount}×
                  </p>
                </div>
                <div className="flex flex-col">
                  <button
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    className="rounded p-1 text-muted-foreground hover:text-white disabled:opacity-20"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => move(index, 1)}
                    disabled={index === drinks.length - 1}
                    className="rounded p-1 text-muted-foreground hover:text-white disabled:opacity-20"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {editing ? (
                <div className="space-y-2">
                  <DrinkFields form={editForm} setForm={setEditForm} idPrefix={drink.id} />
                  <p className="text-[11px] text-muted-foreground">
                    Point changes count for new drinks. Drinks already logged keep their points.
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={() => setEditingId(null)} disabled={isBusy}>
                      Cancel
                    </Button>
                    <Button className="flex-1" onClick={() => saveEdit(drink)} disabled={isBusy || !editForm.name.trim()}>
                      {isBusy ? 'Saving...' : 'Save'}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => startEdit(drink)} disabled={isBusy}>
                    <Pencil /> Edit
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => pickImage(drink.id, 'icon')} disabled={isBusy}>
                    {drink.iconUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={drink.iconUrl} alt="" className="h-4 w-4 object-contain" />
                    ) : (
                      <Smile />
                    )}
                    {drink.iconUrl ? 'Change icon' : 'Icon (PNG)'}
                  </Button>
                  {drink.iconUrl && (
                    <Button size="sm" variant="ghost" onClick={() => removeImage(drink, 'icon')} disabled={isBusy}>
                      <X /> Icon
                    </Button>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => pickImage(drink.id, 'photo')} disabled={isBusy}>
                    <ImagePlus /> {drink.imageUrl ? 'Change photo' : 'Button photo'}
                  </Button>
                  {drink.imageUrl && (
                    <Button size="sm" variant="ghost" onClick={() => removeImage(drink, 'photo')} disabled={isBusy}>
                      <X /> Photo
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      patchDrink(drink.id, { active: !drink.active }, drink.active ? 'Button hidden' : 'Button visible')
                    }
                    disabled={isBusy}
                  >
                    {drink.active ? <EyeOff /> : <Eye />} {drink.active ? 'Hide' : 'Show'}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => deleteDrink(drink)}
                    disabled={isBusy || drink.logCount > 0}
                    title={drink.logCount > 0 ? 'Already logged by someone. Hide it instead.' : 'Delete'}
                  >
                    <Trash2 /> Delete
                  </Button>
                </div>
              )}
            </div>
          );
        })}
        <p className="text-[11px] text-muted-foreground">
          Drinks that were already logged can only be hidden, so nobody loses their points.
        </p>
      </div>
    </div>
  );
}
