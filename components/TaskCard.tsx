'use client';

import { useState } from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Calendar, Tag, User } from 'lucide-react';
import { getPriorityColor, formatDate, getInitials } from '@/lib/utils';
import TaskModal from '@/components/TaskModal';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import type { Task } from '@/types';
import type { Socket } from 'socket.io-client';

interface TaskCardProps {
  task: Task;
  index: number;
  boardId: string;
  socket: Socket | null;
}

export default function TaskCard({ task, index, boardId, socket }: TaskCardProps) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <Draggable draggableId={task.id} index={index}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            onClick={() => setShowModal(true)}
            className={`task-card ${snapshot.isDragging ? 'task-card-dragging' : ''}`}
          >
            {/* Labels */}
            {task.labels && task.labels.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {task.labels.slice(0, 3).map((label) => (
                  <span
                    key={label}
                    className="text-[10px] px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-300"
                  >
                    {label}
                  </span>
                ))}
                {task.labels.length > 3 && (
                  <span className="text-[10px] text-surface-500">
                    +{task.labels.length - 3}
                  </span>
                )}
              </div>
            )}

            {/* Title */}
            <h4 className="text-sm font-medium text-surface-100 mb-1.5 line-clamp-2">
              {task.title}
            </h4>

            {/* Description preview */}
            {task.description && (
              <p className="text-xs text-surface-500 mb-2 line-clamp-2">
                {task.description}
              </p>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between mt-auto pt-2">
              <div className="flex items-center gap-2">
                {/* Priority */}
                <Badge
                  variant="priority"
                  priority={task.priority}
                  className="text-[10px]"
                >
                  {task.priority}
                </Badge>

                {/* Due date */}
                {task.dueDate && (
                  <span className="flex items-center gap-1 text-[10px] text-surface-400">
                    <Calendar className="w-3 h-3" />
                    {formatDate(task.dueDate)}
                  </span>
                )}
              </div>

              {/* Assignee */}
              {task.assignee && (
                <Avatar
                  name={task.assignee.name}
                  image={task.assignee.image}
                  size="xs"
                />
              )}
            </div>
          </div>
        )}
      </Draggable>

      {showModal && (
        <TaskModal
          task={task}
          boardId={boardId}
          socket={socket}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  );
}
