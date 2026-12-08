'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Beer, Crown, ListOrdered, User, Settings, LogOut } from 'lucide-react';
import clsx from 'clsx';
import { useEffect, useState } from 'react';

interface User {
  role: string;
}

const baseLinks = [
  { href: '/dashboard', label: 'Drinks', icon: Beer },
  { href: '/leaderboard', label: 'Ranks', icon: Crown },
  { href: '/activity', label: 'Feed', icon: ListOrdered },
  { href: '/profile/me', label: 'Profile', icon: User }
];

export function MainNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.ok ? res.json() : null)
      .then(u => setUser(u))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  // Hide nav on auth and offline pages
  if (pathname?.startsWith('/login') || pathname?.startsWith('/register') || pathname?.startsWith('/offline')) {
    return null;
  }

  const isAdmin = user?.role === 'ADMIN';
  // keep base links while loading or for non-admins
  const links = isAdmin ? [...baseLinks, { href: '/admin', label: 'Admin', icon: Settings }] : baseLinks;

  return (
    <nav className="fixed bottom-3 left-0 right-0 flex justify-center z-40 pb-[env(safe-area-inset-bottom)]">
      <div className="glass-panel !bg-[#0d0b26]/80 flex items-center justify-between gap-1 px-2 py-2 max-w-md w-full mx-3">
        {links.map((link) => {
          const Icon = link.icon;
          const active =
            pathname === link.href || (link.href === '/profile/me' && pathname?.startsWith('/profile'));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                'relative flex flex-col items-center justify-center flex-1 gap-0.5 rounded-xl py-1.5 text-xs transition-all',
                active
                  ? 'bg-violet-500/15 text-cyan-200 shadow-neon-sm'
                  : 'text-muted-foreground hover:text-cyan-100 hover:bg-white/[0.04]'
              )}
            >
              {active && <span className="absolute -top-2 h-1 w-6 rounded-full neon-gradient shadow-neon-sm" />}
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium uppercase tracking-wide">{link.label}</span>
            </Link>
          );
        })}
        <button
          onClick={handleLogout}
          className="ml-1 flex items-center justify-center rounded-xl px-2.5 py-2 text-muted-foreground hover:bg-rose-500/15 hover:text-rose-300 transition-colors"
          title="Logout"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}

