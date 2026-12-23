import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { demoBoard, isDemo } from '@/lib/demo';
import { updateTaskSchema } from '@/lib/validations';

function findDemoTask(taskId: string) {
  for (const col of demoBoard.columns) {
    const idx = col.tasks.findIndex((t: any) => t.id === taskId);
    if (idx !== -1) return { col, idx, task: col.tasks[idx] };
  }
  return null;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string; taskId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = updateTaskSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    if (isDemo(session.user.id) || isDemo(params.id)) {
      const found = findDemoTask(params.taskId);
      if (!found) {
        return NextResponse.json({ error: 'Task not found' }, { status: 404 });
      }
      const { col, idx, task } = found;
      const data = validation.data;
      if (data.title !== undefined) task.title = data.title;
      if (data.description !== undefined) task.description = data.description;
      if (data.priority !== undefined) task.priority = data.priority;
      if (data.order !== undefined) task.order = data.order;
      if (data.labels !== undefined) task.labels = data.labels;
      if (data.dueDate !== undefined) task.dueDate = data.dueDate;
      if (data.assigneeId !== undefined) {
        task.assigneeId = data.assigneeId;
        task.assignee =
          demoBoard.members.find((m: any) => m.userId === data.assigneeId)?.user ?? null;
      }
      if (data.columnId !== undefined && data.columnId !== col.id) {
        const dest = demoBoard.columns.find((c: any) => c.id === data.columnId);
        if (!dest) {
          return NextResponse.json({ error: 'Column not found in this board' }, { status: 404 });
        }
        col.tasks.splice(idx, 1);
        task.columnId = dest.id;
        if (data.order === undefined) task.order = dest.tasks.length;
        dest.tasks.push(task);
        dest.tasks.sort((a: any, b: any) => a.order - b.order);
      }
      task.updatedAt = new Date().toISOString();
      return NextResponse.json(task);
    }

    const member = await prisma.boardMember.findUnique({
      where: {
        userId_boardId: { userId: session.user.id, boardId: params.id },
      },
    });

    if (!member) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Task must belong to this board
    const existing = await prisma.task.findUnique({
      where: { id: params.taskId },
      include: { column: { select: { boardId: true } } },
    });
    if (!existing || existing.column.boardId !== params.id) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    const data = validation.data;

    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.priority !== undefined) updateData.priority = data.priority;
    if (data.columnId !== undefined) updateData.columnId = data.columnId;
    if (data.order !== undefined) updateData.order = data.order;
    if (data.assigneeId !== undefined) updateData.assigneeId = data.assigneeId;
    if (data.labels !== undefined) updateData.labels = data.labels;
    if (data.dueDate !== undefined) {
      updateData.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    }

    const task = await prisma.task.update({
      where: { id: params.taskId },
      data: updateData,
      include: {
        assignee: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    });

    return NextResponse.json(task);
  } catch (error) {
    console.error('Failed to update task:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string; taskId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (isDemo(session.user.id) || isDemo(params.id)) {
      const found = findDemoTask(params.taskId);
      if (!found) {
        return NextResponse.json({ error: 'Task not found' }, { status: 404 });
      }
      found.col.tasks.splice(found.idx, 1);
      return NextResponse.json({ message: 'Task deleted' });
    }

    const member = await prisma.boardMember.findUnique({
      where: {
        userId_boardId: { userId: session.user.id, boardId: params.id },
      },
    });

    if (!member) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const existing = await prisma.task.findUnique({
      where: { id: params.taskId },
      include: { column: { select: { boardId: true } } },
    });
    if (!existing || existing.column.boardId !== params.id) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 });
    }

    await prisma.task.delete({ where: { id: params.taskId } });

    return NextResponse.json({ message: 'Task deleted' });
  } catch (error) {
    console.error('Failed to delete task:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
