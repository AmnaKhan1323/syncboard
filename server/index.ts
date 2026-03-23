import { Server as SocketIOServer } from 'socket.io';
import { createServer } from 'http';
import type { CursorPosition, Message } from '../types';

const PORT = parseInt(process.env.SOCKET_PORT || '3001', 10);

const httpServer = createServer();

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
  pingTimeout: 60000,
  pingInterval: 25000,
});

interface OnlineUser {
  userId: string;
  userName: string;
  userColor: string;
  socketId: string;
  boardId: string;
}

const onlineUsers = new Map<string, OnlineUser>();
const boardRooms = new Map<string, Set<string>>();

io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`);

  // Join a board room
  socket.on('join-board', (data: { boardId: string; userId: string; userName: string; userColor: string }) => {
    const { boardId, userId, userName, userColor } = data;

    // Leave any previous board rooms
    const existingUser = onlineUsers.get(socket.id);
    if (existingUser) {
      socket.leave(existingUser.boardId);
      const room = boardRooms.get(existingUser.boardId);
      if (room) {
        room.delete(socket.id);
        if (room.size === 0) {
          boardRooms.delete(existingUser.boardId);
        }
      }
      socket.to(existingUser.boardId).emit('user-leave', {
        userId: existingUser.userId,
        userName: existingUser.userName,
        boardId: existingUser.boardId,
      });
    }

    // Join the new board room
    socket.join(boardId);

    onlineUsers.set(socket.id, { userId, userName, userColor, socketId: socket.id, boardId });

    if (!boardRooms.has(boardId)) {
      boardRooms.set(boardId, new Set());
    }
    boardRooms.get(boardId)!.add(socket.id);

    // Notify other board members
    socket.to(boardId).emit('user-join', { userId, userName, boardId });

    // Send current online users in this board to the connecting client
    const roomUsers: { userId: string; userName: string; userColor: string }[] = [];
    const room = boardRooms.get(boardId);
    if (room) {
      room.forEach((socketId) => {
        const user = onlineUsers.get(socketId);
        if (user && user.userId !== userId) {
          roomUsers.push({
            userId: user.userId,
            userName: user.userName,
            userColor: user.userColor,
          });
        }
      });
    }
    socket.emit('board-users', roomUsers);

    console.log(`[Socket] ${userName} joined board ${boardId} (${room?.size || 0} users)`);
  });

  // Cursor movement
  socket.on('cursor-move', (data: CursorPosition) => {
    const user = onlineUsers.get(socket.id);
    if (user) {
      socket.to(user.boardId).emit('cursor-move', {
        ...data,
        userId: user.userId,
        userName: user.userName,
        userColor: user.userColor,
      });
    }
  });

  // Task update
  socket.on('task-update', (data: { task: unknown; boardId: string }) => {
    socket.to(data.boardId).emit('task-update', data);
  });

  // Task move (drag and drop)
  socket.on('task-move', (data: {
    taskId: string;
    sourceColumnId: string;
    destinationColumnId: string;
    newOrder: number;
    boardId: string;
  }) => {
    socket.to(data.boardId).emit('task-move', data);
  });

  // Task create
  socket.on('task-create', (data: { task: unknown; boardId: string }) => {
    socket.to(data.boardId).emit('task-create', data);
  });

  // Task delete
  socket.on('task-delete', (data: { taskId: string; columnId: string; boardId: string }) => {
    socket.to(data.boardId).emit('task-delete', data);
  });

  // Column update
  socket.on('column-update', (data: { column: unknown; boardId: string }) => {
    socket.to(data.boardId).emit('column-update', data);
  });

  // Column create
  socket.on('column-create', (data: { column: unknown; boardId: string }) => {
    socket.to(data.boardId).emit('column-create', data);
  });

  // Chat message
  socket.on('chat-message', (data: Message) => {
    const user = onlineUsers.get(socket.id);
    if (user) {
      socket.to(user.boardId).emit('chat-message', data);
    }
  });

  // Leave board
  socket.on('leave-board', () => {
    handleDisconnect(socket);
  });

  // Disconnect
  socket.on('disconnect', (reason) => {
    console.log(`[Socket] Client disconnected: ${socket.id} (${reason})`);
    handleDisconnect(socket);
  });
});

function handleDisconnect(socket: { id: string; to: (room: string) => { emit: (event: string, data: unknown) => void } }) {
  const user = onlineUsers.get(socket.id);
  if (user) {
    const room = boardRooms.get(user.boardId);
    if (room) {
      room.delete(socket.id);
      if (room.size === 0) {
        boardRooms.delete(user.boardId);
      }
    }

    socket.to(user.boardId).emit('user-leave', {
      userId: user.userId,
      userName: user.userName,
      boardId: user.boardId,
    });

    onlineUsers.delete(socket.id);
    console.log(`[Socket] ${user.userName} left board ${user.boardId}`);
  }
}

httpServer.listen(PORT, () => {
  console.log(`[Socket] WebSocket server running on port ${PORT}`);
  console.log(`[Socket] Accepting connections from ${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}`);
});

export { io };
