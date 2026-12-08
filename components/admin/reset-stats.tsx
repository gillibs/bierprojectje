'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { AlertTriangle } from 'lucide-react';

export function ResetStats() {
  const [loading, setLoading] = useState<string | null>(null);

  const resetAllStats = async () => {
    if (!confirm('Are you sure you want to reset ALL stats? This cannot be undone!')) {
      return;
    }

    setLoading('all');
    try {
      const res = await fetch('/api/admin/reset/all-stats', {
        method: 'POST',
      });

      if (res.ok) {
        toast.success('All stats reset!');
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
    if (!confirm('Are you sure you want to reset all streaks?')) {
      return;
    }

    setLoading('streaks');
    try {
      const res = await fetch('/api/admin/reset/streaks', {
        method: 'POST',
      });

      if (res.ok) {
        toast.success('All streaks reset!');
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
    if (!confirm('Are you sure you want to delete all badges?')) {
      return;
    }

    setLoading('badges');
    try {
      const res = await fetch('/api/admin/reset/badges', {
        method: 'POST',
      });

      if (res.ok) {
        toast.success('All badges deleted!');
      } else {
        toast.error('Failed to delete badges');
      }
    } catch (error) {
      toast.error('Network error');
    } finally {
      setLoading(null);
    }
  };

  const resetAllActivities = async () => {
    if (!confirm('Are you sure you want to delete all activities? Drinks still waiting for votes will be removed too.')) {
      return;
    }

    setLoading('activities');
    try {
      const res = await fetch('/api/admin/reset/activities', {
        method: 'POST',
      });

      if (res.ok) {
        toast.success('All activities deleted!');
      } else {
        toast.error('Failed to delete activities');
      }
    } catch (error) {
      toast.error('Network error');
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-rose-300">
        <AlertTriangle className="h-5 w-5" />
        <p className="text-sm font-medium">Careful: these actions cannot be undone!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Reset All Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Reset all points, streaks, drink logs and photos for all users.
            </p>
            <Button
              variant="destructive"
              onClick={resetAllStats}
              disabled={loading === 'all'}
              className="w-full"
            >
              {loading === 'all' ? 'Resetting...' : 'Reset All Stats'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Reset All Streaks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Only reset the current streaks for all users.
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
            <CardTitle>Delete All Badges</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Delete all earned badges from all users.
            </p>
            <Button
              variant="destructive"
              onClick={resetAllBadges}
              disabled={loading === 'badges'}
              className="w-full"
            >
              {loading === 'badges' ? 'Deleting...' : 'Delete Badges'}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Delete All Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Delete all drink activities and likes.
            </p>
            <Button
              variant="destructive"
              onClick={resetAllActivities}
              disabled={loading === 'activities'}
              className="w-full"
            >
              {loading === 'activities' ? 'Deleting...' : 'Delete Activities'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}