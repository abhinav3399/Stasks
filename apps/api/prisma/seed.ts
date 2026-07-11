import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // Clean slate
  await prisma.taskAssignee.deleteMany();
  await prisma.taskTag.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.task.deleteMany();
  await prisma.list.deleteMany();
  await prisma.space.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.workspaceMembership.deleteMany();
  await prisma.workspace.deleteMany();
  await prisma.user.deleteMany();

  // ── User ──
  const password = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      fullName: 'Alex Turner',
      email: 'alex@stasks.io',
      passwordHash: password,
      avatarUrl: null,
    },
  });

  const member = await prisma.user.create({
    data: {
      fullName: 'Jordan Lee',
      email: 'jordan@stasks.io',
      passwordHash: password,
      avatarUrl: null,
    },
  });

  // ── Workspace ──
  const workspace = await prisma.workspace.create({
    data: {
      name: 'STasks Corporate',
      slug: 'stasks-corporate',
      ownerId: admin.id,
      members: {
        createMany: {
          data: [
            { userId: admin.id, role: 'ADMIN' },
            { userId: member.id, role: 'MEMBER' },
          ],
        },
      },
    },
  });

  // ── Tags ──
  await prisma.tag.createMany({
    data: [
      { name: 'Bug', color: '#ef4444', workspaceId: workspace.id },
      { name: 'Feature', color: '#3b82f6', workspaceId: workspace.id },
    ],
  });

  // ── Spaces ──
  const engineering = await prisma.space.create({
    data: {
      name: 'Engineering',
      icon: 'Code2',
      workspaceId: workspace.id,
    },
  });

  const marketing = await prisma.space.create({
    data: {
      name: 'Marketing',
      icon: 'Megaphone',
      workspaceId: workspace.id,
    },
  });

  const hr = await prisma.space.create({
    data: {
      name: 'People Ops',
      icon: 'Users',
      isPrivate: true,
      workspaceId: workspace.id,
    },
  });

  // ── Lists ──
  const sprint1 = await prisma.list.create({
    data: { name: 'Sprint 1', colorCode: '#6366f1', spaceId: engineering.id },
  });
  const sprint2 = await prisma.list.create({
    data: { name: 'Sprint 2', colorCode: '#8b5cf6', spaceId: engineering.id },
  });
  const backlog = await prisma.list.create({
    data: { name: 'Backlog', colorCode: '#6b7280', spaceId: engineering.id },
  });
  const blogPosts = await prisma.list.create({
    data: { name: 'Blog Posts', colorCode: '#ec4899', spaceId: marketing.id },
  });
  const campaigns = await prisma.list.create({
    data: { name: 'Campaigns', colorCode: '#f59e0b', spaceId: marketing.id },
  });
  const reviews = await prisma.list.create({
    data: { name: 'Performance Reviews', colorCode: '#10b981', spaceId: hr.id },
  });

  // ── Tasks ──
  const task1 = await prisma.task.create({
    data: {
      title: 'Design new onboarding flow',
      description: 'Wireframes for the updated user onboarding experience.',
      status: 'IN_PROGRESS',
      priority: 'HIGH',
      listId: sprint1.id,
      creatorId: admin.id,
    },
  });

  const task2 = await prisma.task.create({
    data: {
      title: 'Fix login timeout bug',
      description: 'Session expires after 15 minutes instead of 60.',
      status: 'TODO',
      priority: 'URGENT',
      listId: sprint1.id,
      creatorId: member.id,
    },
  });

  const task3 = await prisma.task.create({
    data: {
      title: 'Migrate legacy data',
      status: 'TODO',
      priority: 'MEDIUM',
      listId: sprint2.id,
      creatorId: admin.id,
    },
  });

  // ── Assignee ──
  await prisma.taskAssignee.createMany({
    data: [
      { taskId: task1.id, userId: admin.id },
      { taskId: task2.id, userId: member.id },
      { taskId: task3.id, userId: admin.id },
    ],
  });

  // ── Comments ──
  await prisma.comment.create({
    data: {
      content: 'I can take this one.',
      taskId: task1.id,
      authorId: member.id,
    },
  });

  console.log('Seed complete — STasks Corporate is ready.');
  console.log(`  Login: alex@stasks.io / admin123`);
  console.log(`  Login: jordan@stasks.io / admin123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
