'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { generateColor } from '@/lib/utils';
import type { CursorPosition } from '@/types';
import type { Socket } from 'socket.io-client';

export function useLiveCursors(boardId: string, socket: Socket | null) {
  const { data: session } = useSession();
  const [cursors, setCursors] = useState<Map<string, CursorPosition>>(new Map());
  const throttleRef = useRef<number>(0);
  const lastPositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Broadcast local cursor position
  useEffect(() => {
    if (!socket || !session?.user?.id) return;

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      if (now - throttleRef.current < 50) return; // Throttle to ~20fps
      throttleRef.current = now;

      const position: CursorPosition = {
        userId: session.user.id,
        userName: session.user.name || 'Anonymous',
        userColor: generateColor(session.user.id),
        x: e.clientX,
        y: e.clientY,
        boardId,
      };

      lastPositionRef.current = { x: e.clientX, y: e.clientY };
      socket.emit('cursor-move', position);
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [socket, session, boardId]);

  // Receive cursor positions from other users
  useEffect(() => {
    if (!socket) return;

    const handleCursorMove = (data: CursorPosition) => {
      if (data.userId === session?.user?.id) return;

      setCursors((prev) => {
        const next = new Map(prev);
        next.set(data.userId, data);
        return next;
      });
    };

    const handleUserLeave = (data: { userId: string }) => {
      setCursors((prev) => {
        const next = new Map(prev);
        next.delete(data.userId);
        return next;
      });
    };

    socket.on('cursor-move', handleCursorMove);
    socket.on('user-leave', handleUserLeave);

    return () => {
      socket.off('cursor-move', handleCursorMove);
      socket.off('user-leave', handleUserLeave);
    };
  }, [socket, session?.user?.id]);

  // Clean up stale cursors (remove after 10 seconds of inactivity)
  useEffect(() => {
    const interval = setInterval(() => {
      setCursors((prev) => {
        if (prev.size === 0) return prev;
        return new Map(prev);
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return { cursors };
}
