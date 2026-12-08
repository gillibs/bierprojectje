'use client';

import { DrinkIcon } from '@/components/ui/drink-icon';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Stats {
  totalDrinks: number;
  totalUsers: number;
  popularDrink: {
    name: string;
    emoji: string;
    iconUrl?: string | null;
    count: number;
  } | null;
}

export function StatsOverview() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/admin/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (error) {
      console.error('Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading stats...</div>;
  }

  if (!stats) {
    return <div>No stats available</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Total Drinks Logged</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{stats.totalDrinks}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Total Users</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-bold">{stats.totalUsers}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Most Popular Drink</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.popularDrink ? (
            <div className="flex items-center space-x-2">
              <DrinkIcon drink={stats.popularDrink} className="h-8 w-8 text-2xl" />
              <div>
                <p className="font-semibold">{stats.popularDrink.name}</p>
                <p className="text-sm text-muted-foreground">
                  {stats.popularDrink.count} times
                </p>
              </div>
            </div>
          ) : (
            <p>No drinks logged yet</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}