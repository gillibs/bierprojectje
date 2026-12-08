'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';
import { Camera, X } from 'lucide-react';
import { compressImage } from '@/lib/image';
import { DrinkIcon } from '@/components/ui/drink-icon';

interface Drink {
  id: string;
  name: string;
  emoji: string;
  iconUrl?: string | null;
  imageUrl?: string | null;
  points: number;
}

export function DrinkButtons() {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Drink | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchDrinks();
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const fetchDrinks = async () => {
    try {
      const res = await fetch('/api/drinks');
      if (res.ok) {
        const data = await res.json();
        setDrinks(data);
      }
    } catch (error) {
      toast.error('Failed to load drinks');
    } finally {
      setLoading(false);
    }
  };

  const startLogging = (drink: Drink) => {
    setSelected(drink);
    setPhoto(null);
    setPreview(null);
    // Open the camera straight away
    setTimeout(() => fileInput.current?.click(), 0);
  };

  const cancel = () => {
    setSelected(null);
    setPhoto(null);
    setPreview(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const onPhotoChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImage(file);
    setPhoto(compressed);
    setPreview(URL.createObjectURL(compressed));
  };

  const submit = async () => {
    if (!selected || !photo) return;
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append('drinkId', selected.id);
      form.append('photo', photo);

      const res = await fetch('/api/drinks/log', { method: 'POST', body: form });

      if (res.ok) {
        toast.success(`${selected.name} posted! Your friends now have to confirm it.`);
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        cancel();
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Failed to log drink');
      }
    } catch (error) {
      toast.error('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div>Loading drinks...</div>;
  }

  return (
    <>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={onPhotoChosen}
      />

      {drinks.length === 0 && (
        <p className="glass-card text-center text-muted-foreground">No drinks yet. An admin can add them in the Admin panel.</p>
      )}

      <div className="grid grid-cols-2 gap-3">
        {drinks.map((drink, i) => (
          <button
            key={drink.id}
            onClick={() => startLogging(drink)}
            style={{ animationDelay: `${i * 50}ms` }}
            className="group relative h-36 overflow-hidden rounded-2xl glass-panel neon-border text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-neon active:scale-[0.97] animate-float-in"
          >
            {drink.imageUrl ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={drink.imageUrl}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06051a] via-[#06051a]/40 to-transparent" />
              </>
            ) : (
              <>
                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-violet-500/25 blur-2xl transition-opacity group-hover:opacity-100 opacity-70" />
                <DrinkIcon
                  drink={drink}
                  className="absolute left-3 top-3 h-14 w-14 text-4xl justify-start drop-shadow-[0_0_12px_rgba(167,139,250,0.6)]"
                />
              </>
            )}
            <div className="absolute inset-x-3 bottom-3">
              <p className="text-base font-bold leading-tight text-white">{drink.name}</p>
              <span className="mt-1 inline-block rounded-full neon-gradient px-2 py-0.5 text-[11px] font-bold text-white shadow-neon-sm">
                +{drink.points} pts
              </span>
            </div>
          </button>
        ))}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Every drink needs a photo. Your points count once your friends approve it.
      </p>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#03020d]/80 backdrop-blur-sm p-3">
          <div className="glass-panel neon-border !bg-[#0d0b26]/95 w-full max-w-md p-5 space-y-4 animate-float-in">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">
                <DrinkIcon drink={selected} className="mr-1 h-7 w-7 text-2xl" />
                {selected.name} <span className="ml-1 rounded-full neon-gradient px-2 py-0.5 text-xs font-bold text-white">+{selected.points} pts</span>
              </h2>
              <button onClick={cancel} aria-label="Cancel" className="rounded-lg p-1 text-muted-foreground hover:bg-white/10 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {preview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Your proof photo" className="w-full max-h-[50vh] object-contain rounded-xl border border-white/10" />
            ) : (
              <button
                onClick={() => fileInput.current?.click()}
                className="w-full h-48 rounded-xl border-2 border-dashed border-violet-400/40 bg-violet-500/5 flex flex-col items-center justify-center gap-2 text-violet-200 hover:bg-violet-500/10 transition-colors"
              >
                <Camera className="h-8 w-8" />
                <span>Take a photo as proof</span>
              </button>
            )}

            <div className="flex gap-2">
              {preview && (
                <Button variant="outline" className="flex-1" onClick={() => fileInput.current?.click()} disabled={submitting}>
                  Retake
                </Button>
              )}
              <Button
                className="flex-1"
                onClick={submit}
                disabled={!photo || submitting}
              >
                {submitting ? 'Posting...' : 'Post for approval'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
