import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { demoBoard, isDemo, nextId } from '@/lib/demo';
import { createColumnSchema } from '@/lib/validations';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (isDemo(session.user.id) || isDemo(params.id)) {
      const body = await req.json();
      const validation = createColumnSchema.safeParse(body);
      if (!validation.success) {
        return NextResponse.json(
          { error: validation.error.errors[0].message },
          { status: 400 }
        );
      }
      const column = {
        id: nextId('col'),
        title: validation.data.title,
        order: demoBoard.columns.length,
        boardId: params.id,
        tasks: [] as any[],
      };
      demoBoard.columns.push(column);
      return NextResponse.json(column, { status: 201 });
    }

    const member = await prisma.boardMember.findUnique({
      where: {
        userId_boardId: { userId: session.user.id, boardId: params.id },
      },
    });

    if (!member) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const validation = createColumnSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const maxOrder = await prisma.column.aggregate({
      where: { boardId: params.id },
      _max: { order: true },
    });

    const column = await prisma.column.create({
      data: {
        title: validation.data.title,
        order: (maxOrder._max.order ?? -1) + 1,
        boardId: params.id,
      },
      include: { tasks: true },
    });

    return NextResponse.json(column, { status: 201 });
  } catch (error) {
    console.error('Failed to create column:', error);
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
    const { columns } = body as { columns: { id: string; order: number }[] };

    if (!Array.isArray(columns)) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    if (isDemo(session.user.id) || isDemo(params.id)) {
      for (const col of columns) {
        const target = demoBoard.columns.find((c: any) => c.id === col.id);
        if (target) target.order = col.order;
      }
      demoBoard.columns.sort((a: any, b: any) => a.order - b.order);
      return NextResponse.json({ message: 'Columns reordered' });
    }

    const member = await prisma.boardMember.findUnique({
      where: {
        userId_boardId: { userId: session.user.id, boardId: params.id },
      },
    });

    if (!member) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Only reorder columns that belong to this board
    const owned = await prisma.column.findMany({
      where: { id: { in: columns.map((c) => c.id) }, boardId: params.id },
      select: { id: true },
    });
    if (owned.length !== columns.length) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updates = columns.map((col) =>
      prisma.column.update({
        where: { id: col.id },
        data: { order: col.order },
      })
    );

    await prisma.$transaction(updates);

    return NextResponse.json({ message: 'Columns reordered' });
  } catch (error) {
    console.error('Failed to reorder columns:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
