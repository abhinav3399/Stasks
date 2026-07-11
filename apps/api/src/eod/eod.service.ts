import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EodService {
  constructor(private readonly prisma: PrismaService) {}

  async getTeamSummary(date: string) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        avatarUrl: true,
        timeEntries: {
          where: {
            startTime: { gte: start, lt: end },
            endTime: { not: null },
          },
          include: { task: { select: { id: true, title: true } } },
        },
      },
    });

    return users.map((user) => {
      const totalSeconds = user.timeEntries.reduce((s, e) => s + e.durationSeconds, 0);
      return {
        userId: user.id,
        fullName: user.fullName,
        email: user.email,
        avatarUrl: user.avatarUrl,
        totalSeconds,
        totalHours: (totalSeconds / 3600).toFixed(2),
        entries: user.timeEntries.length,
        tasks: [...new Set(user.timeEntries.map((e) => e.task.title))],
      };
    });
  }

  async getDailySummary(userId: string, date: string) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const [timeEntries, tasksCompleted] = await Promise.all([
      this.prisma.timeEntry.findMany({
        where: {
          userId,
          startTime: { gte: start, lt: end },
          endTime: { not: null },
        },
        include: { task: { select: { id: true, title: true } } },
        orderBy: { startTime: 'asc' },
      }),
      this.prisma.task.count({
        where: {
          creatorId: userId,
          updatedAt: { gte: start, lt: end },
          status: 'DONE',
        },
      }),
    ]);

    const totalSeconds = timeEntries.reduce(
      (sum, e) => sum + e.durationSeconds,
      0,
    );

    const perTask = timeEntries.reduce(
      (acc, e) => {
        const id = e.task.id;
        if (!acc[id]) {
          acc[id] = {
            taskId: id,
            taskTitle: e.task.title,
            seconds: 0,
            entries: 0,
          };
        }
        acc[id].seconds += e.durationSeconds;
        acc[id].entries += 1;
        return acc;
      },
      {} as Record<string, { taskId: string; taskTitle: string; seconds: number; entries: number }>,
    );

    return {
      date,
      totalSeconds,
      totalHours: (totalSeconds / 3600).toFixed(2),
      totalTasksCompleted: tasksCompleted,
      taskBreakdown: Object.values(perTask),
    };
  }
}
