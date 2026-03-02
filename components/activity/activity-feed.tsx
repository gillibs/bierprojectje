'use client';

import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';

interface Activity {
  id: string;
  points: number;
  createdAt: string;
  user: {
    id: string;
    username: string;
    avatar?: string;
  };
  drink?: {
    name: string;
    emoji: string;
  };
  likes: { userId: string }[];
}

export function ActivityFeed() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const res = await fetch('/api/activities');
      if (res.ok) {
        const data = await res.json();
        setActivities(data);
      }
    } catch (error) {
      console.error('Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  const toggleLike = async (activityId: string) => {
    try {
      const res = await fetch(`/api/activities/${activityId}/like`, {
        method: 'POST',
      });

      if (res.ok) {
        const data = await res.json();
        setActivities((prev) =>
          prev.map((activity) =>
            activity.id === activityId
              ? {
                  ...activity,
                  likes: data.liked
                    ? [...activity.likes, { userId: 'current' }] // Simplified
                    : activity.likes.filter((like) => like.userId !== 'current'),
                }
              : activity
          )
        );
      }
    } catch (error) {
      console.error('Failed to toggle like');
    }
  };

  if (loading) {
    return <div>Loading activities...</div>;
  }

  return (
    <div className="space-y-4">
      {activities.map((activity) => (
        <div key={activity.id} className="flex items-start space-x-4 p-4 rounded-lg border">
          <Avatar>
            <AvatarImage src={activity.user.avatar} />
            <AvatarFallback>{activity.user.username[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p>
              <span className="font-semibold">{activity.user.username}</span>
              {activity.drink && (
                <>
                  {' drank a '}
                  <span className="font-medium">{activity.drink.emoji} {activity.drink.name}</span>
                  {' (+' + activity.points + ' points)'}
                </>
              )}
            </p>
            <p className="text-sm text-muted-foreground">
              {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => toggleLike(activity.id)}
            className={cn(
              "flex items-center space-x-1",
              activity.likes.length > 0 && "text-red-500"
            )}
          >
            <Heart className={cn("h-4 w-4", activity.likes.length > 0 && "fill-current")} />
            <span>{activity.likes.length}</span>
          </Button>
        </div>
      ))}
    </div>
  );
}