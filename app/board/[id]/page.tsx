'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Users, Settings, X } from 'lucide-react';
import KanbanBoard from '@/components/KanbanBoard';
import LiveCursors from '@/components/LiveCursors';
import TeamChat from '@/components/TeamChat';
import BoardSidebar from '@/components/BoardSidebar';
import Header from '@/components/Header';
import Spinner from '@/components/ui/Spinner';
import { useSocket } from '@/hooks/useSocket';
import { useBoardStore } from '@/store/boardStore';
import type { Board, Column, Task, Message } from '@/types';

export default function BoardPage() {
  const params = useParams();
  const boardId = params.id as string;
  const { data: session } = useSession();
  const { board, setBoard, setLoading, isLoading, setError } = useBoardStore();
  const [showChat, setShowChat] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const socket = useSocket(boardId, session?.user?.id, session?.user?.name || 'Anonymous');

  const fetchBoard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/boards/${boardId}`);
      if (res.ok) {
        const data: Board = await res.json();
        setBoard(data);
      } else {
        setError('Failed to load board');
      }
    } catch {
      setError('Failed to load board');
    } finally {
      setLoading(false);
    }
  }, [boardId, setBoard, setLoading, setError]);

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/boards/${boardId}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data);
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  }, [boardId]);

  useEffect(() => {
    fetchBoard();
    fetchMessages();
  }, [fetchBoard, fetchMessages]);

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (message: Message) => {
      setMessages((prev) => [...prev, message]);
      if (!showChat) {
        setUnreadCount((prev) => prev + 1);
      }
    };

    socket.on('chat-message', handleNewMessage);
    return () => {
      socket.off('chat-message', handleNewMessage);
    };
  }, [socket, showChat]);

  const handleSendMessage = async (content: string) => {
    try {
      const res = await fetch(`/api/boards/${boardId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });

      if (res.ok) {
        const message = await res.json();
        socket?.emit('chat-message', message);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const toggleChat = () => {
    setShowChat((prev) => !prev);
    if (!showChat) {
      setUnreadCount(0);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!board) {
    return (
      <div className="min-h-screen bg-surface-950 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold mb-2">Board not found</h2>
          <p className="text-surface-400">This board doesn&apos;t exist or you don&apos;t have access.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-950 flex flex-col">
      <Header boardTitle={board.title} />

      <div className="flex flex-1 overflow-hidden">
        {/* Board Sidebar */}
        <AnimatePresence>
          {showSidebar && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-r border-surface-800/50 overflow-hidden"
            >
              <BoardSidebar board={board} onClose={() => setShowSidebar(false)} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Board Area */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Board Toolbar */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-surface-800/50 bg-surface-950/80 backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="p-2 rounded-lg hover:bg-surface-800/50 text-surface-400 hover:text-white transition-colors"
              >
                <Settings className="w-4 h-4" />
              </button>
              <span className="text-sm text-surface-400">
                {board.columns?.reduce((sum, col) => sum + (col.tasks?.length || 0), 0) || 0} tasks
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="flex items-center gap-1.5 p-2 rounded-lg hover:bg-surface-800/50 text-surface-400 hover:text-white transition-colors"
              >
                <Users className="w-4 h-4" />
                <span className="text-xs">{board.members?.length || 0}</span>
              </button>
              <button
                onClick={toggleChat}
                className="relative flex items-center gap-1.5 p-2 rounded-lg hover:bg-surface-800/50 text-surface-400 hover:text-white transition-colors"
              >
                <MessageSquare className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-brand-500 text-[10px] font-bold rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Kanban Board */}
          <div className="flex-1 overflow-auto">
            <KanbanBoard boardId={boardId} socket={socket} />
          </div>

          {/* Live Cursors Overlay */}
          <LiveCursors boardId={boardId} socket={socket} />
        </div>

        {/* Chat Panel */}
        <AnimatePresence>
          {showChat && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-l border-surface-800/50 overflow-hidden flex flex-col bg-surface-950"
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-surface-800/50">
                <h3 className="font-semibold text-sm">Team Chat</h3>
                <button
                  onClick={() => setShowChat(false)}
                  className="p-1 rounded-lg hover:bg-surface-800/50 text-surface-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <TeamChat
                messages={messages}
                onSendMessage={handleSendMessage}
                currentUserId={session?.user?.id || ''}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
