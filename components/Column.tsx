'use client';

import { useState } from 'react';
import { Draggable, Droppable } from '@hello-pangea/dnd';
import { MoreHorizontal, Plus, GripVertical } from 'lucide-react';
import TaskCard from '@/components/TaskCard';
import { useBoardStore } from '@/store/boardStore';
import type { Column as ColumnType } from '@/types';
import type { Socket } from 'socket.io-client';

interface ColumnProps {
  column: ColumnType;
  index: number;
  boardId: string;
  socket: Socket | null;
}

const COLUMN_COLORS = [
  'bg-blue-500',
  'bg-purple-500',
  'bg-emerald-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-cyan-500',
  'bg-rose-500',
  'bg-indigo-500',
];

export default function Column({ column, index, boardId, socket }: ColumnProps) {
  const { addTask } = useBoardStore();
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(column.title);

  const colorClass = COLUMN_COLORS[index % COLUMN_COLORS.length];

  const handleAddTask = async () => {
    if (!newTaskTitle.trim()) return;

    try {
      const res = await fetch(`/api/boards/${boardId}/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTaskTitle.trim(),
          columnId: column.id,
        }),
      });

      if (res.ok) {
        const task = await res.json();
        addTask(column.id, task);
        setNewTaskTitle('');
        setIsAddingTask(false);

        socket?.emit('task-create', { task, boardId });
      }
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleUpdateTitle = async () => {
    if (!editedTitle.trim() || editedTitle === column.title) {
      setEditedTitle(column.title);
      setIsEditingTitle(false);
      return;
    }

    setIsEditingTitle(false);
    // Column title update would go through an API call here
  };

  const sortedTasks = [...(column.tasks || [])].sort((a, b) => a.order - b.order);

  return (
    <Draggable draggableId={column.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          className={`flex-shrink-0 w-72 kanban-column flex flex-col ${
            snapshot.isDragging ? 'shadow-2xl shadow-brand-500/10 rotate-1' : ''
          }`}
        >
          {/* Column Header */}
          <div
            {...provided.dragHandleProps}
            className="flex items-center gap-2 px-3 pt-3 pb-2"
          >
            <div className={`w-2 h-2 rounded-full ${colorClass}`} />
            {isEditingTitle ? (
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                onBlur={handleUpdateTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleUpdateTitle();
                  if (e.key === 'Escape') {
                    setEditedTitle(column.title);
                    setIsEditingTitle(false);
                  }
                }}
                className="flex-1 bg-transparent text-sm font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500/40 rounded px-1"
                autoFocus
              />
            ) : (
              <h3
                className="flex-1 text-sm font-semibold text-surface-200 cursor-pointer hover:text-white transition-colors"
                onDoubleClick={() => setIsEditingTitle(true)}
              >
                {column.title}
              </h3>
            )}
            <span className="text-xs text-surface-500 bg-surface-800/60 px-1.5 py-0.5 rounded">
              {sortedTasks.length}
            </span>
            <button className="p-1 rounded hover:bg-surface-700/50 text-surface-500 hover:text-surface-300 transition-colors">
              <MoreHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Tasks */}
          <Droppable droppableId={column.id} type="TASK">
            {(droppableProvided, droppableSnapshot) => (
              <div
                ref={droppableProvided.innerRef}
                {...droppableProvided.droppableProps}
                className={`flex-1 px-2 pb-2 space-y-2 min-h-[80px] overflow-y-auto custom-scrollbar transition-colors duration-200 ${
                  droppableSnapshot.isDraggingOver
                    ? 'bg-brand-500/5 rounded-lg'
                    : ''
                }`}
              >
                {sortedTasks.map((task, taskIndex) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    index={taskIndex}
                    boardId={boardId}
                    socket={socket}
                  />
                ))}
                {droppableProvided.placeholder}
              </div>
            )}
          </Droppable>

          {/* Add Task */}
          <div className="px-2 pb-2">
            {isAddingTask ? (
              <div className="space-y-2">
                <textarea
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddTask();
                    }
                    if (e.key === 'Escape') setIsAddingTask(false);
                  }}
                  placeholder="Enter task title..."
                  className="w-full bg-surface-800/50 border border-surface-700/50 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-500/40"
                  rows={2}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleAddTask}
                    className="flex-1 bg-brand-600 hover:bg-brand-500 text-white text-sm py-1.5 rounded-lg transition-colors"
                  >
                    Add Task
                  </button>
                  <button
                    onClick={() => setIsAddingTask(false)}
                    className="px-3 bg-surface-700/50 hover:bg-surface-700 text-surface-300 text-sm py-1.5 rounded-lg transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setIsAddingTask(true)}
                className="w-full flex items-center gap-1.5 px-3 py-2 rounded-lg text-surface-500 hover:text-surface-300 hover:bg-surface-800/40 transition-all duration-200 text-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                Add task
              </button>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
}
