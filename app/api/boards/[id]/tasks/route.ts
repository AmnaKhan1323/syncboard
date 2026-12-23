import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { demoBoard,isDemo,nextId,DEMO_USER } from '@/lib/demo';
import { createTaskSchema } from '@/lib/validations';

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body0=await req.clone().json().catch(()=>({}));
    if(isDemo(session.user.id)||isDemo(params.id)){const v=createTaskSchema.safeParse(body0);if(!v.success)return NextResponse.json({error:v.error.errors[0].message},{status:400});const col=demoBoard.columns.find((c:any)=>c.id===v.data.columnId);if(!col)return NextResponse.json({error:'Column not found in this board'},{status:404});const assignee=demoBoard.members.find((m:any)=>m.userId===v.data.assigneeId)?.user??null;const t={id:nextId('task'),title:v.data.title,description:v.data.description||null,priority:v.data.priority,order:col.tasks.length,columnId:col.id,assigneeId:assignee?assignee.id:null,assignee,labels:v.data.labels||[],dueDate:v.data.dueDate||null,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};col.tasks.push(t);return NextResponse.json(t,{status:201});}
    const member = await prisma.boardMember.findUnique({
      where: {
        userId_boardId: { userId: session.user.id, boardId: params.id },
      },
    });

    if (!member) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const validation = createTaskSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { title, description, priority, columnId, assigneeId, labels, dueDate } =
      validation.data;

    // Verify column belongs to this board
    const column = await prisma.column.findFirst({
      where: { id: columnId, boardId: params.id },
    });

    if (!column) {
      return NextResponse.json(
        { error: 'Column not found in this board' },
        { status: 404 }
      );
    }

    const maxOrder = await prisma.task.aggregate({
      where: { columnId },
      _max: { order: true },
    });

    const task = await prisma.task.create({
      data: {
        title,
        description: description || null,
        priority,
        order: (maxOrder._max.order ?? -1) + 1,
        columnId,
        assigneeId: assigneeId || null,
        labels: labels || [],
        dueDate: dueDate ? new Date(dueDate) : null,
      },
      include: {
        assignee: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error('Failed to create task:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
