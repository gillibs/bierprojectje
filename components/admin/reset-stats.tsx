'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { AlertTriangle } from 'lucide-react';

export function ResetStats() {
  const [loading, setLoading] = useState<string | null>(null);

  const resetAllStats = async () => {
    if (!confirm('Weet je zeker dat je ALLE stats wilt resetten? Dit kan niet ongedaan worden gemaakt!')) {
      return;
    }

    setLoading('all');
    try {
      const res = await fetch('/api/admin/reset/all-stats', {
        method: 'POST',
      });

      if (res.ok) {
        toast.success('Alle stats gereset!');
      } else {
        toast.error('Fout bij resetten stats');
      }
    } catch (error) {
      toast.error('Network error');
    } finally {
      setLoading(null);
    }
  };

  const resetAllStreaks = async () => {
    if (!confirm('Weet je zeker dat je alle streaks wilt resetten?')) {
      return;
    }

    setLoading('streaks');
    try {
      const res = await fetch('/api/admin/reset/streaks', {
        method: 'POST',
      });

      if (res.ok) {
        toast.success('Alle streaks gereset!');
      } else {
        toast.error('Fout bij resetten streaks');
      }
    } catch (error) {
      toast.error('Network error');
    } finally {
      setLoading(null);
    }
  };

  const resetAllBadges = async () => {
    if (!confirm('Weet je zeker dat je alle badges wilt verwijderen?')) {
      return;
    }

    setLoading('badges');
    try {
      const res = await fetch('/api/admin/reset/badges', {
        method: 'POST',
      });

      if (res.ok) {
        toast.success('Alle badges verwijderd!');
      } else {
        toast.error('Fout bij verwijderen badges');
      }
    } catch (error) {
      toast.error('Network error');
    } finally {
      setLoading(null);
    }
  };

  const resetAllActivities = async () => {
    if (!confirm('Weet je zeker dat je alle activiteiten wilt verwijderen?')) {
      return;
    }

    setLoading('activities');
    try {
      const res = await fetch('/api/admin/reset/activities', {
        method: 'POST',
      });

      if (res.ok) {
        toast.success('Alle activiteiten verwijderd!');
      } else {
        toast.error('Fout bij verwijderen activiteiten');
      }
    } catch (error) {
      toast.error('Network error');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 text-red-500">
        <AlertTriangle className="h-5 w-5" />
        <p className="text-sm font-medium">Let op: Deze acties kunnen niet ongedaan worden gemaakt!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Reset Alle Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Reset alle punten, streaks, en drink logs voor alle gebruikers.
            </p>
            <Button
              variant="destructive"
              onClick={resetAllStats}
              disabled={loading === 'all'}
              className="w-full"
            >
              {loading === 'all' ? 'Resetting...' : 'Reset Alle Stats'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reset Alle Streaks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Reset alleen de huidige streaks voor alle gebruikers.
            </p>
            <Button
              variant="destructive"
              onClick={resetAllStreaks}
              disabled={loading === 'streaks'}
              className="w-full"
            >
              {loading === 'streaks' ? 'Resetting...' : 'Reset Streaks'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Verwijder Alle Badges</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Verwijder alle verdiende badges van alle gebruikers.
            </p>
            <Button
              variant="destructive"
              onClick={resetAllBadges}
              disabled={loading === 'badges'}
              className="w-full"
            >
              {loading === 'badges' ? 'Deleting...' : 'Verwijder Badges'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Verwijder Alle Activiteiten</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Verwijder alle drink activiteiten en likes.
            </p>
            <Button
              variant="destructive"
              onClick={resetAllActivities}
              disabled={loading === 'activities'}
              className="w-full"
            >
              {loading === 'activities' ? 'Deleting...' : 'Verwijder Activiteiten'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}