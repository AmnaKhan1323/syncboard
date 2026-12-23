import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { demoBoard,isDemo } from '@/lib/demo';
import { updateBoardSchema } from '@/lib/validations';

async function checkBoardAccess(boardId: string, userId: string) {
  const member = await prisma.boardMember.findUnique({
    where: {
      userId_boardId: { userId, boardId },
    },
  });
  return member;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if(isDemo(session.user.id)||isDemo(params.id)) return NextResponse.json(demoBoard);
    const member = await checkBoardAccess(params.id, session.user.id);
    if (!member) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const board = await prisma.board.findUnique({
      where: { id: params.id },
      include: {
        columns: {
          include: {
            tasks: {
              include: {
                assignee: {
                  select: { id: true, name: true, email: true, image: true },
                },
              },
              orderBy: { order: 'asc' },
            },
          },
          orderBy: { order: 'asc' },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, image: true },
            },
          },
        },
        createdBy: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    });

    if (!board) {
      return NextResponse.json({ error: 'Board not found' }, { status: 404 });
    }

    return NextResponse.json(board);
  } catch (error) {
    console.error('Failed to fetch board:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const validation = updateBoardSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    if (isDemo(session.user.id) || isDemo(params.id)) {
      if (validation.data.title !== undefined) demoBoard.title = validation.data.title;
      if (validation.data.description !== undefined)
        demoBoard.description = validation.data.description;
      demoBoard.updatedAt = new Date().toISOString();
      return NextResponse.json(demoBoard);
    }

    const member = await checkBoardAccess(params.id, session.user.id);
    if (!member || member.role === 'MEMBER') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const board = await prisma.board.update({
      where: { id: params.id },
      data: validation.data,
      include: {
        columns: {
          include: { tasks: true },
          orderBy: { order: 'asc' },
        },
        members: {
          include: {
            user: {
              select: { id: true, name: true, email: true, image: true },
            },
          },
        },
        createdBy: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    });

    return NextResponse.json(board);
  } catch (error) {
    console.error('Failed to update board:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (isDemo(session.user.id) || isDemo(params.id)) {
      // Demo board is a shared seed; acknowledge without destroying it so
      // the demo keeps working for the next visitor.
      return NextResponse.json({ message: 'Board deleted' });
    }

    const member = await checkBoardAccess(params.id, session.user.id);
    if (!member || member.role !== 'OWNER') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.board.delete({ where: { id: params.id } });

    return NextResponse.json({ message: 'Board deleted' });
  } catch (error) {
    console.error('Failed to delete board:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
