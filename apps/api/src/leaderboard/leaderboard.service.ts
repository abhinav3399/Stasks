import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LeaderboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getLeaderboard(period: string) {
    const now = new Date();
    let start: Date;

    switch (period) {
      case 'DAILY':
        start = new Date(now);
        start.setHours(0, 0, 0, 0);
        break;
      case 'MONTHLY':
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'WEEKLY':
      default:
        start = new Date(now);
        start.setDate(now.getDate() - 7);
        break;
    }

    const users = await this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        avatarUrl: true,
        timeEntries: {
          where: {
            startTime: { gte: start },
            endTime: { not: null },
          },
        },
        assignedTasks: {
          where: {
            task: {
              status: 'DONE',
              updatedAt: { gte: start },
            },
          },
        },
      },
    });

    const leaderboard = users.map((user) => {
      const totalHours = user.timeEntries.reduce((s, e) => s + e.durationSeconds, 0) / 3600;
      const tasksCompleted = user.assignedTasks.length;
      const score = Math.round(tasksCompleted * 10 + totalHours * 5);

      return {
        userId: user.id,
        fullName: user.fullName,
        email: user.email,
        avatarUrl: user.avatarUrl,
        score,
        tasksCompleted,
        totalHours: Math.round(totalHours * 100) / 100,
        timeEntries: user.timeEntries.length,
      };
    });

    return {
      period,
      generatedAt: now.toISOString(),
      rankings: leaderboard.sort((a, b) => b.score - a.score),
    };
  }
}
