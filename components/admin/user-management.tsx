'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface User {
  id: string;
  username: string;
  role: string;
  bannedUntil?: string;
  stats?: {
    totalPoints: number;
  };
}

export function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const banUser = async (userId: string, days: number) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/ban`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ days }),
      });

      if (res.ok) {
        toast.success('User banned');
        fetchUsers();
      } else {
        toast.error('Failed to ban user');
      }
    } catch (error) {
      toast.error('Network error');
    }
  };

  const resetPoints = async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/reset-points`, {
        method: 'POST',
      });

      if (res.ok) {
        toast.success('Points reset');
        fetchUsers();
      } else {
        toast.error('Failed to reset points');
      }
    } catch (error) {
      toast.error('Network error');
    }
  };

  const deleteUser = async (userId: string, username: string) => {
    if (!confirm(`Weet je zeker dat je gebruiker "${username}" wilt verwijderen? Dit kan niet ongedaan worden gemaakt!`)) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/users/${userId}/delete`, {
        method: 'DELETE',
      });

      if (res.ok) {
        toast.success('User deleted');
        fetchUsers();
      } else {
        toast.error('Failed to delete user');
      }
    } catch (error) {
      toast.error('Network error');
    }
  };

  if (loading) {
    return <div>Loading users...</div>;
  }

  return (
    <div className="space-y-4">
      {users.map((user) => (
        <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
          <div>
            <p className="font-semibold">{user.username}</p>
            <p className="text-sm text-muted-foreground">
              Points: {user.stats?.totalPoints || 0}
            </p>
            <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
              {user.role}
            </Badge>
            {user.bannedUntil && (
              <Badge variant="destructive" className="ml-2">
                Banned until {new Date(user.bannedUntil).toLocaleDateString()}
              </Badge>
            )}
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => banUser(user.id, 1)}
            >
              Ban 1 day
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => resetPoints(user.id)}
            >
              Reset Points
            </Button>
            {user.role !== 'ADMIN' && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => deleteUser(user.id, user.username)}
              >
                Delete User
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}