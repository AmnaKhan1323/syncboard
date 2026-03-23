'use client';

import { useEffect, useRef, useCallback } from 'react';
import { io, type Socket } from 'socket.io-client';
import { generateColor } from '@/lib/utils';
import { useBoardStore } from '@/store/boardStore';
import type { Task, Column } from '@/types';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';

export function useSocket(
  boardId: string | null,
  userId: string | undefined,
  userName: string
): Socket | null {
  const socketRef = useRef<Socket | null>(null);
  const { addTask, updateTask, moveTask, removeTask, addColumn, addOnlineUser, removeOnlineUser } =
    useBoardStore();

  useEffect(() => {
    if (!boardId || !userId) return;

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socketRef.current = socket;

    const userColor = generateColor(userId);

    socket.on('connect', () => {
      console.log('[Socket] Connected:', socket.id);
      socket.emit('join-board', { boardId, userId, userName, userColor });
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });

    socket.on('reconnect', () => {
      console.log('[Socket] Reconnected');
      socket.emit('join-board', { boardId, userId, userName, userColor });
    });

    // Board users already online
    socket.on('board-users', (users: { userId: string; userName: string; userColor: string }[]) => {
      users.forEach((user) => {
        addOnlineUser(user.userId, user.userName, user.userColor);
      });
    });

    // User join/leave
    socket.on('user-join', (data: { userId: string; userName: string }) => {
      addOnlineUser(data.userId, data.userName, generateColor(data.userId));
    });

    socket.on('user-leave', (data: { userId: string }) => {
      removeOnlineUser(data.userId);
    });

    // Task events from other users
    socket.on('task-create', (data: { task: Task }) => {
      addTask(data.task.columnId, data.task);
    });

    socket.on('task-update', (data: { task: Task }) => {
      updateTask(data.task.id, data.task);
    });

    socket.on('task-move', (data: {
      taskId: string;
      sourceColumnId: string;
      destinationColumnId: string;
      newOrder: number;
    }) => {
      moveTask(data.taskId, data.sourceColumnId, data.destinationColumnId, data.newOrder);
    });

    socket.on('task-delete', (data: { taskId: string; columnId: string }) => {
      removeTask(data.taskId, data.columnId);
    });

    // Column events
    socket.on('column-create', (data: { column: Column }) => {
      addColumn(data.column);
    });

    return () => {
      socket.emit('leave-board');
      socket.disconnect();
      socketRef.current = null;
    };
  }, [boardId, userId, userName, addTask, updateTask, moveTask, removeTask, addColumn, addOnlineUser, removeOnlineUser]);

  return socketRef.current;
}
