'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

interface Drink {
  id: string;
  name: string;
  emoji: string;
  points: number;
}

export function DrinkButtons() {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDrinks();
  }, []);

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

  const logDrink = async (drinkId: string) => {
    try {
      const res = await fetch('/api/drinks/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drinkId }),
      });

      if (res.ok) {
        toast.success('Drink logged!');
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
        // Optionally refresh data
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to log drink');
      }
    } catch (error) {
      toast.error('Network error');
    }
  };

  if (loading) {
    return <div>Loading drinks...</div>;
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      {drinks.map((drink) => (
        <Button
          key={drink.id}
          onClick={() => logDrink(drink.id)}
          className="h-24 flex flex-col items-center justify-center text-lg font-bold bg-gradient-to-br from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-black shadow-lg"
        >
          <span className="text-2xl">{drink.emoji}</span>
          <span>{drink.name}</span>
          <span className="text-sm">+{drink.points} pts</span>
        </Button>
      ))}
    </div>
  );
}