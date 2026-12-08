'use client';

import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DrinkIcon } from '@/components/ui/drink-icon';

interface User {
  id: string;
  username: string;
  avatar?: string | null;
  stats?: {
    totalPoints: number;
    streak: number;
    longestStreak: number;
  } | null;
}

interface UserBadge {
  badge: {
    name: string;
    description: string;
    icon: string;
  };
}

interface Activity {
  id: string;
  points: number;
  createdAt: string;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  drink?: {
    name: string;
    emoji: string;
    iconUrl?: string | null;
  };
}

export function ProfileView({ user }: { user: User }) {
  const [badges, setBadges] = useState<UserBadge[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);

  useEffect(() => {
    fetchProfileData();
  }, [user.id]);

  const fetchProfileData = async () => {
    try {
      // Fetch badges
      const badgesRes = await fetch(`/api/users/${user.id}/badges`);
      if (badgesRes.ok) {
        const badgesData = await badgesRes.json();
        setBadges(badgesData);
      }

      // Fetch recent activities
      const activitiesRes = await fetch(`/api/users/${user.id}/activities`);
      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json();
        setActivities(activitiesData);
      }
    } catch (error) {
      console.error('Failed to load profile data');
    }
  };

  const stats = [
    { label: 'Points', value: user.stats?.totalPoints || 0 },
    { label: 'Streak', value: `${user.stats?.streak || 0}d` },
    { label: 'Best', value: `${user.stats?.longestStreak || 0}d` },
    { label: 'Badges', value: badges.length },
  ];

  return (
    <div className="space-y-5">
      <div className="glass-panel neon-border flex items-center gap-4 p-5">
        <Avatar className="h-20 w-20 ring-2 ring-violet-400/60 shadow-neon">
          <AvatarImage src={user.avatar ?? undefined} />
          <AvatarFallback className="neon-gradient text-3xl font-bold text-white">
            {user.username[0].toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-bold">{user.username}</h2>
          <p className="text-3xl font-bold neon-text leading-tight">{user.stats?.totalPoints || 0} pts</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {stats.map((s) => (
          <div key={s.label} className="glass-panel flex flex-col items-center py-3">
            <span className="text-lg font-bold">{s.value}</span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Badges</CardTitle>
        </CardHeader>
        <CardContent>
          {badges.length === 0 ? (
            <p className="text-sm text-muted-foreground">No badges yet. Keep drinking (responsibly).</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {badges.map((userBadge, index) => (
                <Badge key={index} variant="secondary" className="flex items-center gap-1 py-1" title={userBadge.badge.description}>
                  <span>{userBadge.badge.icon}</span>
                  <span>{userBadge.badge.name}</span>
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Recent activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-white/5">
            {activities.length === 0 && <p className="text-sm text-muted-foreground">Nothing logged yet.</p>}
            {activities.slice(0, 10).map((activity) => (
              <div key={activity.id} className="flex items-center gap-2 py-2 text-sm">
                {activity.drink && (
                  <>
                    <DrinkIcon drink={activity.drink} className="h-6 w-6 text-lg" />
                    <span className="flex-1 truncate">{activity.drink.name}</span>
                    {activity.status === 'PENDING' && (
                      <span className="status-pill bg-cyan-400/15 text-cyan-200 border border-cyan-300/30">voting</span>
                    )}
                    {activity.status === 'REJECTED' && (
                      <span className="status-pill bg-rose-500/15 text-rose-300 border border-rose-400/30">fake</span>
                    )}
                    <span className={activity.status === 'REJECTED' ? 'text-muted-foreground line-through' : 'font-semibold text-violet-200'}>
                      +{activity.points}
                    </span>
                  </>
                )}
                <span className="w-20 text-right text-xs text-muted-foreground">
                  {new Date(activity.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
