export interface User {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
}

export interface Board {
  id: string;
  title: string;
  description: string | null;
  createdById: string;
  createdBy?: User;
  columns: Column[];
  members: BoardMemberWithUser[];
  createdAt: string;
  updatedAt: string;
}

export interface Column {
  id: string;
  title: string;
  order: number;
  boardId: string;
  tasks: Task[];
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  order: number;
  columnId: string;
  assigneeId: string | null;
  assignee?: User | null;
  labels: string[];
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type Role = 'OWNER' | 'ADMIN' | 'MEMBER';

export interface BoardMember {
  userId: string;
  boardId: string;
  role: Role;
  joinedAt: string;
}

export interface BoardMemberWithUser extends BoardMember {
  user: User;
}

export interface Message {
  id: string;
  content: string;
  boardId: string;
  userId: string;
  user?: User;
  createdAt: string;
}

export interface CursorPosition {
  userId: string;
  userName: string;
  userColor: string;
  x: number;
  y: number;
  boardId: string;
}

export interface SocketEvents {
  'cursor-move': (data: CursorPosition) => void;
  'task-update': (data: { task: Task; boardId: string }) => void;
  'task-move': (data: {
    taskId: string;
    sourceColumnId: string;
    destinationColumnId: string;
    newOrder: number;
    boardId: string;
  }) => void;
  'column-update': (data: { column: Column; boardId: string }) => void;
  'column-create': (data: { column: Column; boardId: string }) => void;
  'task-create': (data: { task: Task; boardId: string }) => void;
  'task-delete': (data: { taskId: string; columnId: string; boardId: string }) => void;
  'chat-message': (data: Message) => void;
  'user-join': (data: { userId: string; userName: string; boardId: string }) => void;
  'user-leave': (data: { userId: string; userName: string; boardId: string }) => void;
}

export interface BoardStore {
  board: Board | null;
  isLoading: boolean;
  error: string | null;
  onlineUsers: Map<string, { userName: string; userColor: string }>;
  setBoard: (board: Board) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  addColumn: (column: Column) => void;
  updateColumn: (columnId: string, updates: Partial<Column>) => void;
  removeColumn: (columnId: string) => void;
  addTask: (columnId: string, task: Task) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  moveTask: (
    taskId: string,
    sourceColumnId: string,
    destinationColumnId: string,
    newOrder: number
  ) => void;
  removeTask: (taskId: string, columnId: string) => void;
  addOnlineUser: (userId: string, userName: string, userColor: string) => void;
  removeOnlineUser: (userId: string) => void;
}

export interface CreateBoardInput {
  title: string;
  description?: string;
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  priority?: Priority;
  columnId: string;
  assigneeId?: string;
  labels?: string[];
  dueDate?: string;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  priority?: Priority;
  columnId?: string;
  order?: number;
  assigneeId?: string | null;
  labels?: string[];
  dueDate?: string | null;
}

export interface CreateColumnInput {
  title: string;
  boardId: string;
}
