'use client';

import { useState, useCallback } from 'react';
import type { Board, Task, Column, CreateTaskInput } from '@/types';

export function useBoard(boardId: string) {
  const [board, setBoard] = useState<Board | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBoard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/boards/${boardId}`);
      if (!res.ok) throw new Error('Failed to fetch board');
      const data = await res.json();
      setBoard(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load board');
    } finally {
      setIsLoading(false);
    }
  }, [boardId]);

  const addTask = useCallback(
    async (input: CreateTaskInput) => {
      try {
        const res = await fetch(`/api/boards/${boardId}/tasks`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });

        if (!res.ok) throw new Error('Failed to create task');
        const newTask: Task = await res.json();

        setBoard((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            columns: prev.columns.map((col) =>
              col.id === input.columnId
                ? { ...col, tasks: [...col.tasks, newTask] }
                : col
            ),
          };
        });

        return newTask;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create task');
        return null;
      }
    },
    [boardId]
  );

  const moveTask = useCallback(
    async (
      taskId: string,
      sourceColumnId: string,
      destColumnId: string,
      newOrder: number
    ) => {
      // Optimistic update
      setBoard((prev) => {
        if (!prev) return prev;

        let movedTask: Task | undefined;
        const newColumns = prev.columns.map((col) => {
          if (col.id === sourceColumnId) {
            const taskIndex = col.tasks.findIndex((t) => t.id === taskId);
            if (taskIndex !== -1) {
              movedTask = { ...col.tasks[taskIndex], columnId: destColumnId, order: newOrder };
              return {
                ...col,
                tasks: col.tasks.filter((t) => t.id !== taskId),
              };
            }
          }
          return col;
        });

        if (!movedTask) return prev;

        return {
          ...prev,
          columns: newColumns.map((col) => {
            if (col.id === destColumnId) {
              const tasks = [...col.tasks];
              tasks.splice(newOrder, 0, movedTask!);
              return {
                ...col,
                tasks: tasks.map((t, i) => ({ ...t, order: i })),
              };
            }
            return col;
          }),
        };
      });

      try {
        await fetch(`/api/boards/${boardId}/tasks/${taskId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ columnId: destColumnId, order: newOrder }),
        });
      } catch {
        fetchBoard(); // Revert by refetching
      }
    },
    [boardId, fetchBoard]
  );

  const addColumn = useCallback(
    async (title: string) => {
      try {
        const res = await fetch(`/api/boards/${boardId}/columns`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title }),
        });

        if (!res.ok) throw new Error('Failed to create column');
        const newColumn: Column = await res.json();

        setBoard((prev) => {
          if (!prev) return prev;
          return { ...prev, columns: [...prev.columns, newColumn] };
        });

        return newColumn;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create column');
        return null;
      }
    },
    [boardId]
  );

  const deleteTask = useCallback(
    async (taskId: string, columnId: string) => {
      setBoard((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          columns: prev.columns.map((col) =>
            col.id === columnId
              ? { ...col, tasks: col.tasks.filter((t) => t.id !== taskId) }
              : col
          ),
        };
      });

      try {
        await fetch(`/api/boards/${boardId}/tasks/${taskId}`, {
          method: 'DELETE',
        });
      } catch {
        fetchBoard();
      }
    },
    [boardId, fetchBoard]
  );

  return {
    board,
    isLoading,
    error,
    fetchBoard,
    addTask,
    moveTask,
    addColumn,
    deleteTask,
    setBoard,
  };
}
