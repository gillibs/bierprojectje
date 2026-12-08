'use client';

import { useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Crown, Flame } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LeaderboardUser {
  rank: number;
  id: string;
  username: string;
  avatar?: string | null;
  totalPoints: number;
  streak: number;
}

const PODIUM = [
  { ring: 'ring-amber-300/70', glow: 'shadow-[0_0_30px_-6px_rgba(252,211,77,0.7)]', label: 'text-amber-200', height: 'h-28' },
  { ring: 'ring-slate-200/60', glow: 'shadow-[0_0_24px_-8px_rgba(226,232,240,0.6)]', label: 'text-slate-200', height: 'h-20' },
  { ring: 'ring-orange-400/60', glow: 'shadow-[0_0_24px_-8px_rgba(251,146,60,0.6)]', label: 'text-orange-200', height: 'h-14' },
];

function UserAvatar({ user, className }: { user: LeaderboardUser; className?: string }) {
  return (
    <Avatar className={className}>
      <AvatarImage src={user.avatar ?? undefined} />
      <AvatarFallback className="neon-gradient text-white font-bold">{user.username[0].toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}

export function Leaderboard() {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('/api/leaderboard');
      if (res.ok) {
        setUsers(await res.json());
      }
    } catch (error) {
      console.error('Failed to load leaderboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center text-muted-foreground">Loading leaderboard...</div>;
  }

  if (users.length === 0) {
    return <p className="glass-card text-center text-muted-foreground">Nobody on the board yet.</p>;
  }

  const top = users.slice(0, 3);
  // podium order: 2nd, 1st, 3rd
  const podium = [top[1], top[0], top[2]].filter(Boolean) as LeaderboardUser[];
  const rest = users.slice(3);

  return (
    <div className="space-y-5">
      <div className="glass-panel neon-border px-3 pt-5 pb-3">
        <div className="flex items-end justify-center gap-3">
          {podium.map((user) => {
            const style = PODIUM[user.rank - 1];
            return (
              <div key={user.id} className="flex w-1/3 flex-col items-center gap-2 animate-float-in">
                {user.rank === 1 && <Crown className="h-6 w-6 text-amber-300 drop-shadow-[0_0_8px_rgba(252,211,77,0.8)]" />}
                <UserAvatar
                  user={user}
                  className={cn('ring-2', style.ring, style.glow, user.rank === 1 ? 'h-16 w-16' : 'h-12 w-12')}
                />
                <p className="max-w-full truncate text-sm font-semibold">{user.username}</p>
                <div
                  className={cn(
                    'flex w-full flex-col items-center justify-start rounded-t-xl border border-white/10 bg-white/[0.05] pt-2',
                    style.height
                  )}
                >
                  <span className={cn('text-lg font-bold', style.label)}>{user.totalPoints}</span>
                  <span className="text-[10px] uppercase tracking-widest text-muted-foreground">#{user.rank}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {rest.length > 0 && (
        <div className="space-y-2">
          {rest.map((user) => (
            <div key={user.id} className="glass-card flex items-center gap-3 !py-3 animate-float-in">
              <span className="w-7 text-center text-sm font-bold text-muted-foreground">#{user.rank}</span>
              <UserAvatar user={user} className="h-9 w-9 ring-1 ring-white/15" />
              <div className="flex-1 min-w-0">
                <p className="truncate font-semibold">{user.username}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Flame className="h-3 w-3 text-fuchsia-400" /> {user.streak} day streak
                </p>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold neon-text">{user.totalPoints}</p>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground">pts</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
