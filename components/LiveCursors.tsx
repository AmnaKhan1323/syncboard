'use client';

import { useEffect, useRef, useCallback } from 'react';
import { MousePointer2 } from 'lucide-react';
import { useLiveCursors } from '@/hooks/useLiveCursors';
import type { Socket } from 'socket.io-client';

interface LiveCursorsProps {
  boardId: string;
  socket: Socket | null;
}

export default function LiveCursors({ boardId, socket }: LiveCursorsProps) {
  const { cursors } = useLiveCursors(boardId, socket);

  return (
    <>
      {Array.from(cursors.entries()).map(([userId, cursor]) => (
        <div
          key={userId}
          className="live-cursor"
          style={{
            left: cursor.x,
            top: cursor.y,
            transition: 'left 75ms linear, top 75ms linear',
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M0.928711 0.642578L5.07143 14.7854L7.21429 8.35684L13.6429 6.21398L0.928711 0.642578Z"
              fill={cursor.userColor}
              stroke={cursor.userColor}
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className="live-cursor-label"
            style={{ backgroundColor: cursor.userColor }}
          >
            {cursor.userName}
          </span>
        </div>
      ))}
    </>
  );
}
