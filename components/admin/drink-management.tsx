'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface Drink {
  id: string;
  name: string;
  emoji: string;
  points: number;
  active: boolean;
}

export function DrinkManagement() {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [loading, setLoading] = useState(true);
  const [newDrink, setNewDrink] = useState({
    name: '',
    emoji: '',
    points: 1,
  });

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

  const createDrink = async () => {
    try {
      const res = await fetch('/api/drinks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDrink),
      });

      if (res.ok) {
        toast.success('Drink created');
        setNewDrink({ name: '', emoji: '', points: 1 });
        fetchDrinks();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Failed to create drink');
      }
    } catch (error) {
      toast.error('Network error');
    }
  };

  const toggleActive = async (drinkId: string, active: boolean) => {
    try {
      const res = await fetch(`/api/drinks/${drinkId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active }),
      });

      if (res.ok) {
        toast.success('Drink updated');
        fetchDrinks();
      } else {
        toast.error('Failed to update drink');
      }
    } catch (error) {
      toast.error('Network error');
    }
  };

  if (loading) {
    return <div>Loading drinks...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Create New Drink</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={newDrink.name}
              onChange={(e) => setNewDrink({ ...newDrink, name: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="emoji">Emoji</Label>
            <Input
              id="emoji"
              value={newDrink.emoji}
              onChange={(e) => setNewDrink({ ...newDrink, emoji: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="points">Points</Label>
            <Input
              id="points"
              type="number"
              value={newDrink.points}
              onChange={(e) => setNewDrink({ ...newDrink, points: parseInt(e.target.value) || 1 })}
            />
          </div>
        </div>
        <Button onClick={createDrink}>Create Drink</Button>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Existing Drinks</h3>
        {drinks.map((drink) => (
          <div key={drink.id} className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center space-x-4">
              <span className="text-2xl">{drink.emoji}</span>
              <div>
                <p className="font-semibold">{drink.name}</p>
                <p className="text-sm text-muted-foreground">{drink.points} points</p>
              </div>
            </div>
            <Button
              variant={drink.active ? "destructive" : "default"}
              onClick={() => toggleActive(drink.id, !drink.active)}
            >
              {drink.active ? 'Deactivate' : 'Activate'}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}