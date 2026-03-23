import { create } from 'zustand';
import type { Board, Column, Task, BoardStore } from '@/types';

export const useBoardStore = create<BoardStore>((set, get) => ({
  board: null,
  isLoading: false,
  error: null,
  onlineUsers: new Map(),

  setBoard: (board: Board) => set({ board, error: null }),

  setLoading: (isLoading: boolean) => set({ isLoading }),

  setError: (error: string | null) => set({ error }),

  addColumn: (column: Column) =>
    set((state) => {
      if (!state.board) return state;
      return {
        board: {
          ...state.board,
          columns: [...state.board.columns, column],
        },
      };
    }),

  updateColumn: (columnId: string, updates: Partial<Column>) =>
    set((state) => {
      if (!state.board) return state;
      return {
        board: {
          ...state.board,
          columns: state.board.columns.map((col) =>
            col.id === columnId ? { ...col, ...updates } : col
          ),
        },
      };
    }),

  removeColumn: (columnId: string) =>
    set((state) => {
      if (!state.board) return state;
      return {
        board: {
          ...state.board,
          columns: state.board.columns.filter((col) => col.id !== columnId),
        },
      };
    }),

  addTask: (columnId: string, task: Task) =>
    set((state) => {
      if (!state.board) return state;

      // Check if task already exists (avoid duplicates from socket + local)
      const columnIndex = state.board.columns.findIndex((col) => col.id === columnId);
      if (columnIndex === -1) return state;

      const existingTask = state.board.columns[columnIndex].tasks.find(
        (t) => t.id === task.id
      );
      if (existingTask) return state;

      return {
        board: {
          ...state.board,
          columns: state.board.columns.map((col) =>
            col.id === columnId
              ? { ...col, tasks: [...col.tasks, task] }
              : col
          ),
        },
      };
    }),

  updateTask: (taskId: string, updates: Partial<Task>) =>
    set((state) => {
      if (!state.board) return state;
      return {
        board: {
          ...state.board,
          columns: state.board.columns.map((col) => ({
            ...col,
            tasks: col.tasks.map((task) =>
              task.id === taskId ? { ...task, ...updates } : task
            ),
          })),
        },
      };
    }),

  moveTask: (
    taskId: string,
    sourceColumnId: string,
    destinationColumnId: string,
    newOrder: number
  ) =>
    set((state) => {
      if (!state.board) return state;

      const columns = [...state.board.columns];

      // Find the task in the source column
      const sourceColIndex = columns.findIndex((col) => col.id === sourceColumnId);
      if (sourceColIndex === -1) return state;

      const sourceCol = { ...columns[sourceColIndex] };
      const sourceTasks = [...sourceCol.tasks];
      const taskIndex = sourceTasks.findIndex((t) => t.id === taskId);
      if (taskIndex === -1) return state;

      const [movedTask] = sourceTasks.splice(taskIndex, 1);

      if (sourceColumnId === destinationColumnId) {
        // Same column reorder
        sourceTasks.splice(newOrder, 0, { ...movedTask, order: newOrder });
        columns[sourceColIndex] = {
          ...sourceCol,
          tasks: sourceTasks.map((t, i) => ({ ...t, order: i })),
        };
      } else {
        // Move to different column
        columns[sourceColIndex] = {
          ...sourceCol,
          tasks: sourceTasks.map((t, i) => ({ ...t, order: i })),
        };

        const destColIndex = columns.findIndex((col) => col.id === destinationColumnId);
        if (destColIndex === -1) return state;

        const destCol = { ...columns[destColIndex] };
        const destTasks = [...destCol.tasks];
        destTasks.splice(newOrder, 0, {
          ...movedTask,
          columnId: destinationColumnId,
          order: newOrder,
        });
        columns[destColIndex] = {
          ...destCol,
          tasks: destTasks.map((t, i) => ({ ...t, order: i })),
        };
      }

      return {
        board: {
          ...state.board,
          columns,
        },
      };
    }),

  removeTask: (taskId: string, columnId: string) =>
    set((state) => {
      if (!state.board) return state;
      return {
        board: {
          ...state.board,
          columns: state.board.columns.map((col) =>
            col.id === columnId
              ? { ...col, tasks: col.tasks.filter((t) => t.id !== taskId) }
              : col
          ),
        },
      };
    }),

  addOnlineUser: (userId: string, userName: string, userColor: string) =>
    set((state) => {
      const newMap = new Map(state.onlineUsers);
      newMap.set(userId, { userName, userColor });
      return { onlineUsers: newMap };
    }),

  removeOnlineUser: (userId: string) =>
    set((state) => {
      const newMap = new Map(state.onlineUsers);
      newMap.delete(userId);
      return { onlineUsers: newMap };
    }),
}));
