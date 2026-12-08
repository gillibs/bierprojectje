'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Ban, Eye, EyeOff, KeyRound, Pencil, RotateCcw, Shield, ShieldOff, Trash2, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface User {
  id: string;
  username: string;
  role: string;
  bannedUntil?: string | null;
  stats?: { totalPoints: number } | null;
}

type Mode = { id: string; kind: 'password' | 'rename' } | null;

async function readError(res: Response, fallback: string) {
  const data = await res.json().catch(() => ({}));
  return data.error || fallback;
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        autoComplete="new-password"
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-white"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [me, setMe] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);

  const [newUser, setNewUser] = useState({ username: '', password: '', admin: false });
  const [mode, setMode] = useState<Mode>(null);
  const [value, setValue] = useState('');

  useEffect(() => {
    fetchUsers();
    fetch('/api/auth/me')
      .then((r) => (r.ok ? r.json() : null))
      .then((u) => setMe(u?.id ?? null))
      .catch(() => {});
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok) setUsers(await res.json());
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const request = async (id: string, url: string, init: RequestInit, success: string) => {
    setBusy(id);
    try {
      const res = await fetch(url, init);
      if (!res.ok) {
        toast.error(await readError(res, 'Something went wrong'));
        return false;
      }
      toast.success(success);
      await fetchUsers();
      return true;
    } catch {
      toast.error('Network error');
      return false;
    } finally {
      setBusy(null);
    }
  };

  const patch = (user: User, data: Record<string, unknown>, success: string) =>
    request(
      user.id,
      `/api/admin/users/${user.id}`,
      { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) },
      success
    );

  const createUser = async () => {
    const ok = await request(
      'new',
      '/api/admin/users',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: newUser.username,
          password: newUser.password,
          role: newUser.admin ? 'ADMIN' : 'USER',
        }),
      },
      `${newUser.username} added`
    );
    if (ok) setNewUser({ username: '', password: '', admin: false });
  };

  const saveMode = async (user: User) => {
    if (!mode) return;
    const ok =
      mode.kind === 'password'
        ? await patch(user, { password: value }, `New password set for ${user.username}`)
        : await patch(user, { username: value }, 'Username changed');
    if (ok) {
      setMode(null);
      setValue('');
    }
  };

  const banUser = (user: User, days: number) =>
    request(
      user.id,
      `/api/admin/users/${user.id}/ban`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ days }) },
      `${user.username} banned for ${days} day${days > 1 ? 's' : ''}`
    );

  const resetPoints = (user: User) => {
    if (!confirm(`Reset all points and streaks of ${user.username}?`)) return;
    request(user.id, `/api/admin/users/${user.id}/reset-points`, { method: 'POST' }, 'Points reset');
  };

  const deleteUser = (user: User) => {
    if (!confirm(`Are you sure you want to delete user "${user.username}"? This cannot be undone!`)) return;
    request(user.id, `/api/admin/users/${user.id}/delete`, { method: 'DELETE' }, 'User deleted');
  };

  if (loading) {
    return <div className="text-center text-muted-foreground">Loading users...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Add user */}
      <form
        className="glass-panel neon-border p-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          createUser();
        }}
      >
        <h3 className="flex items-center gap-2 font-semibold">
          <UserPlus className="h-4 w-4 text-cyan-300" /> Add a friend
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label htmlFor="new-username" className="text-xs text-muted-foreground">Username</Label>
            <Input
              id="new-username"
              value={newUser.username}
              maxLength={24}
              autoComplete="off"
              onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="new-password" className="text-xs text-muted-foreground">Password</Label>
            <PasswordInput
              id="new-password"
              value={newUser.password}
              placeholder="min. 6 characters"
              onChange={(v) => setNewUser({ ...newUser, password: v })}
            />
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            <input
              type="checkbox"
              checked={newUser.admin}
              onChange={(e) => setNewUser({ ...newUser, admin: e.target.checked })}
              className="h-4 w-4 accent-violet-500"
            />
            Make admin
          </label>
          <Button
            type="submit"
            disabled={busy === 'new' || newUser.username.trim().length < 3 || newUser.password.length < 6}
          >
            {busy === 'new' ? 'Adding...' : 'Add user'}
          </Button>
        </div>
        <p className="text-[11px] text-muted-foreground">
          Share the username and password with your friend. They can log in right away.
        </p>
      </form>

      {/* Users */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Users ({users.length})
        </h3>
        {users.map((user) => {
          const isMe = user.id === me;
          const isBusy = busy === user.id;
          const banned = user.bannedUntil && new Date(user.bannedUntil) > new Date();
          const editing = mode?.id === user.id ? mode.kind : null;

          return (
            <div key={user.id} className={cn('glass-card space-y-3', banned && 'border-rose-400/30')}>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full neon-gradient font-bold text-white">
                  {user.username[0]?.toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">
                    {user.username} {isMe && <span className="text-xs text-muted-foreground">(you)</span>}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <span
                      className={cn(
                        'status-pill',
                        user.role === 'ADMIN'
                          ? 'bg-violet-500/20 text-violet-200 border border-violet-400/30'
                          : 'bg-white/10 text-muted-foreground'
                      )}
                    >
                      {user.role === 'ADMIN' ? 'admin' : 'member'}
                    </span>
                    {banned && (
                      <span className="status-pill bg-rose-500/15 text-rose-300 border border-rose-400/30">
                        banned until {new Date(user.bannedUntil!).toLocaleDateString()}
                      </span>
                    )}
                    <span className="text-xs text-muted-foreground">{user.stats?.totalPoints || 0} pts</span>
                  </div>
                </div>
              </div>

              {editing ? (
                <form
                  className="space-y-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveMode(user);
                  }}
                >
                  <Label htmlFor={`edit-${user.id}`} className="text-xs text-muted-foreground">
                    {editing === 'password' ? `New password for ${user.username}` : 'New username'}
                  </Label>
                  {editing === 'password' ? (
                    <PasswordInput id={`edit-${user.id}`} value={value} onChange={setValue} placeholder="min. 6 characters" />
                  ) : (
                    <Input id={`edit-${user.id}`} value={value} maxLength={24} onChange={(e) => setValue(e.target.value)} />
                  )}
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setMode(null);
                        setValue('');
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1"
                      disabled={isBusy || (editing === 'password' ? value.length < 6 : value.trim().length < 3)}
                    >
                      Save
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={isBusy}
                    onClick={() => {
                      setMode({ id: user.id, kind: 'password' });
                      setValue('');
                    }}
                  >
                    <KeyRound /> Password
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={isBusy}
                    onClick={() => {
                      setMode({ id: user.id, kind: 'rename' });
                      setValue(user.username);
                    }}
                  >
                    <Pencil /> Rename
                  </Button>
                  {!isMe && (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={isBusy}
                      onClick={() =>
                        patch(
                          user,
                          { role: user.role === 'ADMIN' ? 'USER' : 'ADMIN' },
                          user.role === 'ADMIN' ? `${user.username} is no longer admin` : `${user.username} is now admin`
                        )
                      }
                    >
                      {user.role === 'ADMIN' ? <ShieldOff /> : <Shield />}
                      {user.role === 'ADMIN' ? 'Remove admin' : 'Make admin'}
                    </Button>
                  )}
                  <Button size="sm" variant="secondary" disabled={isBusy} onClick={() => resetPoints(user)}>
                    <RotateCcw /> Reset pts
                  </Button>
                  {!isMe &&
                    (banned ? (
                      <Button size="sm" variant="secondary" disabled={isBusy} onClick={() => patch(user, { unban: true }, 'Ban lifted')}>
                        <Ban /> Unban
                      </Button>
                    ) : (
                      <Button size="sm" variant="secondary" disabled={isBusy} onClick={() => banUser(user, 1)}>
                        <Ban /> Ban 1 day
                      </Button>
                    ))}
                  {!isMe && user.role !== 'ADMIN' && (
                    <Button size="sm" variant="destructive" disabled={isBusy} onClick={() => deleteUser(user)}>
                      <Trash2 /> Delete
                    </Button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
