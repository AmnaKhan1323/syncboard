import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { demoBoard, isDemo, nextId } from '@/lib/demo';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (isDemo(session.user.id) || isDemo(params.id)) {
      return NextResponse.json(demoBoard.members);
    }

    const currentMember = await prisma.boardMember.findUnique({
      where: {
        userId_boardId: { userId: session.user.id, boardId: params.id },
      },
    });
    if (!currentMember) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const members = await prisma.boardMember.findMany({
      where: { boardId: params.id },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    });

    return NextResponse.json(members);
  } catch (error) {
    console.error('Failed to fetch members:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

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
      const { email, role = 'MEMBER' } = body as { email: string; role?: string };
      if (!email) {
        return NextResponse.json({ error: 'Email is required' }, { status: 400 });
      }
      if (demoBoard.members.some((m: any) => m.user?.email === email)) {
        return NextResponse.json(
          { error: 'User is already a member of this board' },
          { status: 409 }
        );
      }
      const member = {
        userId: nextId('user'),
        boardId: params.id,
        role: ['ADMIN', 'MEMBER'].includes(role) ? role : 'MEMBER',
        joinedAt: new Date().toISOString(),
        user: {
          id: nextId('user'),
          name: email.split('@')[0],
          email,
          image: null,
        },
      };
      member.userId = member.user.id;
      demoBoard.members.push(member);
      return NextResponse.json(member, { status: 201 });
    }

    const currentMember = await prisma.boardMember.findUnique({
      where: {
        userId_boardId: { userId: session.user.id, boardId: params.id },
      },
    });

    if (!currentMember || currentMember.role === 'MEMBER') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await req.json();
    const { email, role = 'MEMBER' } = body as { email: string; role?: string };

    if (!email) {
      return NextResponse.json(
        { error: 'Email is required' },
        { status: 400 }
      );
    }

    const userToInvite = await prisma.user.findUnique({
      where: { email },
    });

    if (!userToInvite) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const existingMember = await prisma.boardMember.findUnique({
      where: {
        userId_boardId: { userId: userToInvite.id, boardId: params.id },
      },
    });

    if (existingMember) {
      return NextResponse.json(
        { error: 'User is already a member of this board' },
        { status: 409 }
      );
    }

    const validRoles = ['ADMIN', 'MEMBER'];
    const memberRole = validRoles.includes(role) ? role : 'MEMBER';

    const member = await prisma.boardMember.create({
      data: {
        userId: userToInvite.id,
        boardId: params.id,
        role: memberRole as 'ADMIN' | 'MEMBER',
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, image: true },
        },
      },
    });

    return NextResponse.json(member, { status: 201 });
  } catch (error) {
    console.error('Failed to invite member:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
