'use client';

import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface User {
  id: string;
  username: string;
  avatar?: string;
  stats?: {
    totalPoints: number;
    streak: number;
    longestStreak: number;
  };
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
  drink?: {
    name: string;
    emoji: string;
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

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Avatar className="h-20 w-20">
          <AvatarImage src={user.avatar} />
          <AvatarFallback className="text-2xl">{user.username[0].toUpperCase()}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-bold">{user.username}</h1>
          <p className="text-muted-foreground">Total Points: {user.stats?.totalPoints || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Current Streak</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{user.stats?.streak || 0} days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Longest Streak</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{user.stats?.longestStreak || 0} days</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Badges Earned</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{badges.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Badges</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {badges.map((userBadge, index) => (
              <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                <span>{userBadge.badge.icon}</span>
                <span>{userBadge.badge.name}</span>
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {activities.slice(0, 10).map((activity) => (
              <div key={activity.id} className="flex items-center space-x-2 text-sm">
                {activity.drink && (
                  <>
                    <span>{activity.drink.emoji}</span>
                    <span>Drank {activity.drink.name}</span>
                    <span className="text-muted-foreground">(+{activity.points})</span>
                  </>
                )}
                <span className="text-muted-foreground">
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