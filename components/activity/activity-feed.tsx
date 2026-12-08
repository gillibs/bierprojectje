'use client';

import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Check, Heart, Trash2, X } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { DrinkIcon } from '@/components/ui/drink-icon';

type Status = 'PENDING' | 'APPROVED' | 'REJECTED';

interface Activity {
  id: string;
  points: number;
  createdAt: string;
  drinkLogId: string | null;
  status: Status;
  photoUrl: string | null;
  yesVotes: number;
  noVotes: number;
  myVote: boolean | null;
  user: {
    id: string;
    username: string;
    avatar?: string | null;
  };
  drink?: {
    name: string;
    emoji: string;
    iconUrl?: string | null;
  } | null;
  likes: { userId: string }[];
}

interface FeedResponse {
  currentUserId: string;
  isAdmin: boolean;
  votesNeeded: number;
  activities: Activity[];
}

const STATUS_LABEL: Record<Status, { text: string; className: string }> = {
  PENDING: { text: 'Voting', className: 'bg-cyan-400/15 text-cyan-200 border border-cyan-300/30' },
  APPROVED: { text: 'Approved', className: 'bg-emerald-400/15 text-emerald-300 border border-emerald-300/30' },
  REJECTED: { text: 'Rejected', className: 'bg-rose-500/15 text-rose-300 border border-rose-400/30' },
};

export function ActivityFeed() {
  const [feed, setFeed] = useState<FeedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [enlarged, setEnlarged] = useState<string | null>(null);

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      const res = await fetch('/api/activities');
      if (res.ok) {
        setFeed(await res.json());
      }
    } catch (error) {
      console.error('Failed to load activities');
    } finally {
      setLoading(false);
    }
  };

  const updateActivity = (id: string, change: (a: Activity) => Activity) => {
    setFeed((prev) =>
      prev ? { ...prev, activities: prev.activities.map((a) => (a.id === id ? change(a) : a)) } : prev
    );
  };

  const toggleLike = async (activity: Activity) => {
    if (!feed) return;
    try {
      const res = await fetch(`/api/activities/${activity.id}/like`, { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        updateActivity(activity.id, (a) => ({
          ...a,
          likes: data.liked
            ? [...a.likes, { userId: feed.currentUserId }]
            : a.likes.filter((like) => like.userId !== feed.currentUserId),
        }));
      }
    } catch (error) {
      console.error('Failed to toggle like');
    }
  };

  const vote = async (activity: Activity, approve: boolean) => {
    if (!activity.drinkLogId) return;
    setBusy(activity.id);
    try {
      const res = await fetch(`/api/drinks/log/${activity.drinkLogId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approve }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || 'Vote failed');
        return;
      }
      updateActivity(activity.id, (a) => ({
        ...a,
        status: data.status,
        yesVotes: data.yesVotes,
        noVotes: data.noVotes,
        myVote: approve,
      }));
      if (data.status === 'APPROVED') toast.success(`Approved! ${activity.user.username} gets the points.`);
      else if (data.status === 'REJECTED') toast(`Rejected. No points for ${activity.user.username}.`);
      else toast.success('Vote counted');
    } catch {
      toast.error('Network error');
    } finally {
      setBusy(null);
    }
  };

  const adminResolve = async (activity: Activity, approve: boolean) => {
    if (!activity.drinkLogId) return;
    if (!confirm(`Admin: ${approve ? 'approve' : 'reject'} this drink without waiting for votes?`)) return;
    setBusy(activity.id);
    try {
      const res = await fetch(`/api/admin/drink-logs/${activity.drinkLogId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approve }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || 'Failed');
        return;
      }
      updateActivity(activity.id, (a) => ({ ...a, status: data.status }));
    } finally {
      setBusy(null);
    }
  };

  const deleteActivity = async (activity: Activity) => {
    const what = activity.drink ? `${activity.user.username}'s ${activity.drink.name}` : 'this activity';
    const extra = activity.status === 'APPROVED' ? ` ${activity.points} point(s) will be taken off ${activity.user.username}.` : '';
    if (!confirm(`Delete ${what}?${extra} This cannot be undone.`)) return;
    setBusy(activity.id);
    try {
      const res = await fetch(`/api/admin/activities/${activity.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error || 'Failed to delete');
        return;
      }
      setFeed((prev) => (prev ? { ...prev, activities: prev.activities.filter((a) => a.id !== activity.id) } : prev));
      toast.success(data.pointsRemoved ? `Deleted, ${data.pointsRemoved} point(s) removed` : 'Deleted');
    } catch {
      toast.error('Network error');
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return <div>Loading activities...</div>;
  }

  if (!feed || feed.activities.length === 0) {
    return <p className="glass-card text-center text-muted-foreground">No drinks yet. Be the first!</p>;
  }

  return (
    <div className="space-y-4">
      {feed.activities.map((activity) => {
        const isOwn = activity.user.id === feed.currentUserId;
        const liked = activity.likes.some((l) => l.userId === feed.currentUserId);
        const label = STATUS_LABEL[activity.status];
        const canVote = activity.status === 'PENDING' && !isOwn && activity.myVote === null;
        const totalVotes = activity.yesVotes + activity.noVotes;

        return (
          <div
            key={activity.id}
            className={cn(
              'glass-card space-y-3 animate-float-in',
              activity.status === 'PENDING' && !isOwn && activity.myVote === null && 'neon-border',
              activity.status === 'REJECTED' && 'opacity-60'
            )}
          >
            <div className="flex items-start space-x-4">
              <Avatar className="ring-2 ring-violet-400/40">
                <AvatarImage src={activity.user.avatar ?? undefined} />
                <AvatarFallback className="neon-gradient text-white font-bold">{activity.user.username[0].toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p>
                  <span className="font-semibold">{activity.user.username}</span>
                  {activity.drink && (
                    <>
                      {' drank a '}
                      <span className="font-medium">
                        <DrinkIcon drink={activity.drink} className="h-5 w-5 text-base" /> {activity.drink.name}
                      </span>
                      <span className={cn(activity.status === 'REJECTED' && 'line-through')}>
                        {' (+' + activity.points + ' points)'}
                      </span>
                    </>
                  )}
                </p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}</span>
                  {activity.drinkLogId && (
                    <span className={cn('status-pill', label.className)}>
                      {label.text}
                    </span>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleLike(activity)}
                className={cn('flex items-center space-x-1', liked && 'text-fuchsia-400')}
              >
                <Heart className={cn('h-4 w-4', liked && 'fill-current')} />
                <span>{activity.likes.length}</span>
              </Button>
              {feed.isAdmin && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteActivity(activity)}
                  disabled={busy === activity.id}
                  className="px-2 text-muted-foreground hover:text-rose-300 hover:bg-rose-500/10"
                  aria-label="Delete activity"
                  title="Delete (admin)"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>

            {activity.photoUrl && (
              <button onClick={() => setEnlarged(activity.photoUrl)} className="block w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activity.photoUrl}
                  alt={`Proof photo from ${activity.user.username}`}
                  loading="lazy"
                  className="w-full max-h-80 object-cover rounded-xl border border-white/10"
                />
              </button>
            )}

            {activity.status === 'PENDING' && activity.drinkLogId && (
              <div className="space-y-2">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full neon-gradient transition-all"
                    style={{ width: `${Math.min(100, (totalVotes / feed.votesNeeded) * 100)}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {totalVotes}/{feed.votesNeeded} votes · 👍 {activity.yesVotes} · 👎 {activity.noVotes}
                  {isOwn && ' · You can’t vote on your own drink'}
                  {activity.myVote !== null && ` · You voted ${activity.myVote ? 'real' : 'fake'}`}
                </p>
                {canVote && (
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 !bg-none !shadow-none bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 hover:bg-emerald-500/25"
                      disabled={busy === activity.id}
                      onClick={() => vote(activity, true)}
                    >
                      <Check className="h-4 w-4 mr-1" /> Real
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 !bg-none !shadow-none bg-rose-500/15 border border-rose-400/40 text-rose-200 hover:bg-rose-500/25"
                      disabled={busy === activity.id}
                      onClick={() => vote(activity, false)}
                    >
                      <X className="h-4 w-4 mr-1" /> Fake
                    </Button>
                  </div>
                )}
                {feed.isAdmin && (
                  <div className="flex gap-2 text-xs">
                    <button
                      className="text-emerald-300/80 underline disabled:opacity-50"
                      disabled={busy === activity.id}
                      onClick={() => adminResolve(activity, true)}
                    >
                      Admin: approve now
                    </button>
                    <button
                      className="text-rose-300/80 underline disabled:opacity-50"
                      disabled={busy === activity.id}
                      onClick={() => adminResolve(activity, false)}
                    >
                      Admin: reject now
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}

      {enlarged && (
        <button
          className="fixed inset-0 z-50 bg-[#03020d]/90 backdrop-blur-sm flex items-center justify-center p-3"
          onClick={() => setEnlarged(null)}
          aria-label="Close photo"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={enlarged} alt="Proof photo" className="max-h-full max-w-full object-contain rounded-lg" />
        </button>
      )}
    </div>
  );
}
