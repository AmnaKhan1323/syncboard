'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Layers, Clock, Star, Plus, Zap } from 'lucide-react';

const navItems = [
  { href: '/dashboard', label: 'All Boards', icon: Layers },
  { href: '/dashboard?filter=recent', label: 'Recent', icon: Clock },
  { href: '/dashboard?filter=starred', label: 'Starred', icon: Star },
];

export default function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-60 border-r border-surface-800/50 bg-surface-950/80 backdrop-blur-xl h-[calc(100vh-4rem)] flex flex-col">
      <div className="p-4 flex-1">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href === '/dashboard' && pathname === '/dashboard');
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-brand-500/10 text-brand-400 font-medium'
                    : 'text-surface-400 hover:text-white hover:bg-surface-800/30'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-surface-800/50">
        <div className="flex items-center gap-2 text-xs text-surface-600">
          <div className="w-4 h-4 rounded bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center">
            <Zap className="w-2.5 h-2.5 text-white" />
          </div>
          <span>SyncBoard v1.0</span>
        </div>
      </div>
    </aside>
  );
}
