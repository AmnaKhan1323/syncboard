'use client';

import { Users, Settings, Shield, X } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import type { Board } from '@/types';

interface BoardSidebarProps {
  board: Board;
  onClose: () => void;
}

export default function BoardSidebar({ board, onClose }: BoardSidebarProps) {
  return (
    <div className="h-full bg-surface-950 p-4 space-y-6 overflow-y-auto custom-scrollbar">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-sm">Board Info</h3>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-surface-800/50 text-surface-400 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Board Details */}
      <div className="space-y-3">
        <div>
          <h4 className="text-lg font-bold">{board.title}</h4>
          {board.description && (
            <p className="text-sm text-surface-400 mt-1">{board.description}</p>
          )}
        </div>
        <div className="flex items-center gap-4 text-xs text-surface-500">
          <span>{board.columns?.length || 0} columns</span>
          <span>
            {board.columns?.reduce(
              (sum, col) => sum + (col.tasks?.length || 0),
              0
            ) || 0}{' '}
            tasks
          </span>
        </div>
      </div>

      {/* Members */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-4 h-4 text-surface-400" />
          <h4 className="text-sm font-medium">
            Members ({board.members?.length || 0})
          </h4>
        </div>
        <div className="space-y-2">
          {board.members?.map((member) => (
            <div
              key={member.userId}
              className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-surface-800/30 transition-colors"
            >
              <div className="relative">
                <Avatar
                  name={member.user.name}
                  image={member.user.image}
                  size="sm"
                />
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-surface-950" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {member.user.name || member.user.email}
                </p>
                <p className="text-xs text-surface-500">{member.user.email}</p>
              </div>
              <Badge
                variant={
                  member.role === 'OWNER'
                    ? 'default'
                    : member.role === 'ADMIN'
                    ? 'secondary'
                    : 'outline'
                }
                className="text-[10px]"
              >
                {member.role}
              </Badge>
            </div>
          ))}
        </div>
      </div>

      {/* Board Settings */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Settings className="w-4 h-4 text-surface-400" />
          <h4 className="text-sm font-medium">Settings</h4>
        </div>
        <div className="space-y-2">
          <button className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-surface-300 hover:bg-surface-800/30 transition-colors">
            <Shield className="w-3.5 h-3.5" />
            Manage Permissions
          </button>
        </div>
      </div>
    </div>
  );
}
