'use client';

import { useCallback } from 'react';
import {
  DragDropContext,
  Droppable,
  type DropResult,
} from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import Column from '@/components/Column';
import { useBoardStore } from '@/store/boardStore';
import type { Socket } from 'socket.io-client';

interface KanbanBoardProps {
  boardId: string;
  socket: Socket | null;
}

export default function KanbanBoard({ boardId, socket }: KanbanBoardProps) {
  const { board, moveTask, addColumn, updateColumn } = useBoardStore();
  const [newColumnTitle, setNewColumnTitle] = useState('');
  const [isAddingColumn, setIsAddingColumn] = useState(false);

  const handleDragEnd = useCallback(
    async (result: DropResult) => {
      const { destination, source, draggableId, type } = result;

      if (!destination) return;
      if (
        destination.droppableId === source.droppableId &&
        destination.index === source.index
      ) {
        return;
      }

      if (type === 'COLUMN') {
        // Reorder columns — update store
        if (!board) return;
        const newColumns = [...board.columns];
        const [movedColumn] = newColumns.splice(source.index, 1);
        newColumns.splice(destination.index, 0, movedColumn);

        const reorderedColumns = newColumns.map((col, idx) => ({
          ...col,
          order: idx,
        }));

        reorderedColumns.forEach((col) => {
          updateColumn(col.id, { order: col.order });
        });

        // Persist
        await fetch(`/api/boards/${boardId}/columns`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            columns: reorderedColumns.map((c) => ({ id: c.id, order: c.order })),
          }),
        });

        socket?.emit('column-update', {
          column: reorderedColumns[destination.index],
          boardId,
        });
        return;
      }

      // Task drag
      const sourceColumnId = source.droppableId;
      const destinationColumnId = destination.droppableId;
      const newOrder = destination.index;

      // Optimistic update
      moveTask(draggableId, sourceColumnId, destinationColumnId, newOrder);

      // Persist
      try {
        await fetch(`/api/boards/${boardId}/tasks/${draggableId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            columnId: destinationColumnId,
            order: newOrder,
          }),
        });

        socket?.emit('task-move', {
          taskId: draggableId,
          sourceColumnId,
          destinationColumnId,
          newOrder,
          boardId,
        });
      } catch (error) {
        console.error('Failed to move task:', error);
        // Revert on failure
        moveTask(draggableId, destinationColumnId, sourceColumnId, source.index);
      }
    },
    [board, boardId, moveTask, updateColumn, socket]
  );

  const handleAddColumn = async () => {
    if (!newColumnTitle.trim()) return;

    try {
      const res = await fetch(`/api/boards/${boardId}/columns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newColumnTitle.trim() }),
      });

      if (res.ok) {
        const column = await res.json();
        addColumn(column);
        setNewColumnTitle('');
        setIsAddingColumn(false);

        socket?.emit('column-create', { column, boardId });
      }
    } catch (error) {
      console.error('Failed to create column:', error);
    }
  };

  if (!board?.columns) return null;

  const sortedColumns = [...board.columns].sort((a, b) => a.order - b.order);

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="board" direction="horizontal" type="COLUMN">
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="flex gap-4 p-6 h-full overflow-x-auto custom-scrollbar"
          >
            {sortedColumns.map((column, index) => (
              <Column
                key={column.id}
                column={column}
                index={index}
                boardId={boardId}
                socket={socket}
              />
            ))}
            {provided.placeholder}

            {/* Add Column */}
            <div className="flex-shrink-0 w-72">
              {isAddingColumn ? (
                <div className="kanban-column p-3 space-y-2">
                  <input
                    type="text"
                    value={newColumnTitle}
                    onChange={(e) => setNewColumnTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddColumn();
                      if (e.key === 'Escape') setIsAddingColumn(false);
                    }}
                    placeholder="Column title..."
                    className="w-full bg-surface-800/50 border border-surface-700/50 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={handleAddColumn}
                      className="flex-1 bg-brand-600 hover:bg-brand-500 text-white text-sm py-1.5 rounded-lg transition-colors"
                    >
                      Add
                    </button>
                    <button
                      onClick={() => setIsAddingColumn(false)}
                      className="flex-1 bg-surface-700/50 hover:bg-surface-700 text-surface-300 text-sm py-1.5 rounded-lg transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setIsAddingColumn(true)}
                  className="w-full flex items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-surface-700/40 text-surface-500 hover:text-surface-300 hover:border-surface-600/60 transition-all duration-200"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm font-medium">Add Column</span>
                </button>
              )}
            </div>
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}
