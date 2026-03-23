'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Clock, Layers } from 'lucide-react';
import BoardCard from '@/components/BoardCard';
import CreateBoardModal from '@/components/CreateBoardModal';
import Spinner from '@/components/ui/Spinner';
import type { Board } from '@/types';

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [boards, setBoards] = useState<Board[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin');
    }
  }, [status, router]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchBoards();
    }
  }, [status]);

  const fetchBoards = async () => {
    try {
      const res = await fetch('/api/boards');
      if (res.ok) {
        const data = await res.json();
        setBoards(data);
      }
    } catch (error) {
      console.error('Failed to fetch boards:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBoardCreated = (newBoard: Board) => {
    setBoards((prev) => [newBoard, ...prev]);
    setShowCreateModal(false);
  };

  const filteredBoards = boards.filter(
    (board) =>
      board.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      board.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (status === 'loading' || isLoading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-4rem)]">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome back, {session?.user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="text-surface-400 text-sm mt-1">
            Manage your boards and collaborate with your team
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 bg-gradient-to-r from-brand-600 to-cyan-600 hover:from-brand-500 hover:to-cyan-500 text-white px-4 py-2.5 rounded-xl font-medium transition-all duration-300 shadow-lg shadow-brand-500/25"
        >
          <Plus className="w-4 h-4" />
          New Board
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-surface-500" />
        <input
          type="text"
          placeholder="Search boards..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full max-w-md bg-surface-900/50 border border-surface-700/50 rounded-xl pl-10 pr-4 py-2.5 text-sm placeholder:text-surface-600 focus:outline-none focus:ring-2 focus:ring-brand-500/40 transition-all"
        />
      </div>

      {/* Boards Grid */}
      {filteredBoards.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-20"
        >
          <div className="w-16 h-16 rounded-2xl bg-surface-800/50 flex items-center justify-center mx-auto mb-4">
            <Layers className="w-8 h-8 text-surface-500" />
          </div>
          <h3 className="text-lg font-medium mb-2">
            {searchQuery ? 'No boards found' : 'No boards yet'}
          </h3>
          <p className="text-surface-400 text-sm mb-6">
            {searchQuery
              ? 'Try adjusting your search query'
              : 'Create your first board to start collaborating'}
          </p>
          {!searchQuery && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white px-4 py-2.5 rounded-xl font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Board
            </button>
          )}
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {filteredBoards.map((board, i) => (
              <motion.div
                key={board.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <BoardCard board={board} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Recent Activity */}
      {boards.length > 0 && (
        <div className="mt-12">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Clock className="w-4 h-4 text-surface-400" />
            Recent Activity
          </h2>
          <div className="space-y-3">
            {boards.slice(0, 5).map((board) => (
              <div
                key={`activity-${board.id}`}
                className="glass-card px-4 py-3 rounded-xl flex items-center gap-3"
              >
                <div className="w-2 h-2 rounded-full bg-brand-500" />
                <span className="text-sm text-surface-300">
                  Board &quot;{board.title}&quot; was updated
                </span>
                <span className="text-xs text-surface-500 ml-auto">
                  {new Date(board.updatedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <AnimatePresence>
        {showCreateModal && (
          <CreateBoardModal
            onClose={() => setShowCreateModal(false)}
            onCreated={handleBoardCreated}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
