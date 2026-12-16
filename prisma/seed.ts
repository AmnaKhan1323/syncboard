/**
 * Demo seed for the free-tier deployment.
 *
 * Creates (idempotently) a demo account and a demo board so visitors can
 * log in immediately:
 *   email:    demo@syncboard.app
 *   password: Demo1234!
 *
 * These credentials are public and demo-only — never reuse them anywhere
 * real. Safe to re-run: existing demo data is left untouched.
 *
 * Run with: npm run db:seed   (requires DATABASE_URL)
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@syncboard.app';
const DEMO_PASSWORD = 'Demo1234!'; // demo-only, documented in the README
const DEMO_BOARD_TITLE = 'SyncBoard Demo';

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const demoUser = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { name: 'Demo User', password: passwordHash },
    create: { name: 'Demo User', email: DEMO_EMAIL, password: passwordHash },
  });
  console.log(`Demo user ready: ${demoUser.email}`);

  const existingBoard = await prisma.board.findFirst({
    where: { title: DEMO_BOARD_TITLE, createdById: demoUser.id },
  });
  if (existingBoard) {
    console.log(`Demo board already exists (${existingBoard.id}); skipping.`);
    return;
  }

  const board = await prisma.board.create({
    data: {
      title: DEMO_BOARD_TITLE,
      description: 'A demo board — drag tasks around and open it in two tabs to see real-time sync.',
      createdById: demoUser.id,
      members: {
        create: { userId: demoUser.id, role: 'OWNER' },
      },
      columns: {
        create: [
          {
            title: 'To Do',
            order: 0,
            tasks: {
              create: [
                {
                  title: 'Explore the demo board',
                  description: 'Drag this card to another column.',
                  priority: 'MEDIUM',
                  order: 0,
                  labels: ['demo'],
                  assigneeId: demoUser.id,
                },
                {
                  title: 'Open a second browser tab',
                  description: 'Move your cursor and watch it sync in real time.',
                  priority: 'HIGH',
                  order: 1,
                  labels: ['demo', 'realtime'],
                },
              ],
            },
          },
          {
            title: 'In Progress',
            order: 1,
            tasks: {
              create: [
                {
                  title: 'Try the board chat',
                  description: 'Send a message and see it appear instantly.',
                  priority: 'LOW',
                  order: 0,
                  labels: ['demo'],
                  assigneeId: demoUser.id,
                },
              ],
            },
          },
          {
            title: 'Done',
            order: 2,
            tasks: {
              create: [
                {
                  title: 'Deploy SyncBoard to the free tier',
                  description: 'Next.js on Vercel, Socket.io on Render, Postgres on Neon.',
                  priority: 'MEDIUM',
                  order: 0,
                  labels: ['demo', 'deployment'],
                },
              ],
            },
          },
        ],
      },
    },
    include: { columns: { include: { tasks: true } } },
  });

  const taskCount = board.columns.reduce(
    (sum: number, column: { tasks: unknown[] }) => sum + column.tasks.length,
    0
  );
  console.log(
    `Demo board created (${board.id}) with ${board.columns.length} columns and ${taskCount} tasks.`
  );
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
