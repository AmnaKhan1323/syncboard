'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useState, useRef, useEffect } from 'react';
import { Zap, Bell, ChevronRight, LogOut, User, Settings } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';

interface HeaderProps {
  boardTitle?: string;
}

export default function Header({ boardTitle }: HeaderProps) {
  const { data: session } = useSession();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 border-b border-surface-800/50 bg-surface-950/80 backdrop-blur-xl px-4 flex items-center justify-between sticky top-0 z-40">
      {/* Left */}
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-cyan-500 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold hidden sm:block">SyncBoard</span>
        </Link>

        {boardTitle && (
          <div className="flex items-center gap-2 text-surface-400">
            <ChevronRight className="w-4 h-4" />
            <span className="text-sm font-medium text-white">{boardTitle}</span>
          </div>
        )}
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-surface-800/50 text-surface-400 hover:text-white transition-colors">
          <Bell className="w-4 h-4" />
        </button>

        {/* User Menu */}
        {session?.user && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-surface-800/50 transition-colors"
            >
              <Avatar
                name={session.user.name}
                image={session.user.image}
                size="sm"
              />
              <span className="text-sm font-medium hidden sm:block">
                {session.user.name}
              </span>
            </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-56 glass-card rounded-xl overflow-hidden shadow-xl shadow-black/30 animate-slide-down border border-surface-700/50">
                <div className="px-4 py-3 border-b border-surface-700/50">
                  <p className="text-sm font-medium">{session.user.name}</p>
                  <p className="text-xs text-surface-400">{session.user.email}</p>
                </div>
                <div className="py-1">
                  <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-surface-300 hover:bg-surface-800/30 hover:text-white transition-colors">
                    <User className="w-4 h-4" />
                    Profile
                  </button>
                  <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-surface-300 hover:bg-surface-800/30 hover:text-white transition-colors">
                    <Settings className="w-4 h-4" />
                    Settings
                  </button>
                </div>
                <div className="border-t border-surface-700/50 py-1">
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
