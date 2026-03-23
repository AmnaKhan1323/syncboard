'use client';

import Link from 'next/link';
import { Calendar, Users, Layers } from 'lucide-react';
import { formatRelativeDate } from '@/lib/utils';
import Avatar from '@/components/ui/Avatar';
import type { Board } from '@/types';

interface BoardCardProps {
  board: Board;
}

export default function BoardCard({ board }: BoardCardProps) {
  const taskCount =
    board.columns?.reduce((sum, col) => sum + (col.tasks?.length || 0), 0) || 0;
  const columnCount = board.columns?.length || 0;

  return (
    <Link href={`/board/${board.id}`}>
      <div className="glass-card-hover p-5 rounded-xl group cursor-pointer">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-white group-hover:text-brand-300 transition-colors truncate">
              {board.title}
            </h3>
            {board.description && (
              <p className="text-sm text-surface-400 mt-1 line-clamp-2">
                {board.description}
              </p>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs text-surface-500 mb-4">
          <span className="flex items-center gap-1">
            <Layers className="w-3 h-3" />
            {columnCount} columns
          </span>
          <span>{taskCount} tasks</span>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          {/* Member Avatars */}
          <div className="flex -space-x-2">
            {board.members?.slice(0, 4).map((member) => (
              <Avatar
                key={member.userId}
                name={member.user?.name}
                image={member.user?.image}
                size="xs"
                className="ring-2 ring-surface-900"
              />
            ))}
            {(board.members?.length || 0) > 4 && (
              <div className="w-6 h-6 rounded-full bg-surface-700 border-2 border-surface-900 flex items-center justify-center text-[10px] text-surface-400">
                +{board.members!.length - 4}
              </div>
            )}
          </div>

          {/* Last updated */}
          <span className="text-xs text-surface-500 flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {formatRelativeDate(board.updatedAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}
