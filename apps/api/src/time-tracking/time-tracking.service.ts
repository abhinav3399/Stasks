import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TimeTrackingService {
  constructor(private readonly prisma: PrismaService) {}

  async startTimer(taskId: string, userId: string) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');

    const active = await this.prisma.timeEntry.findFirst({
      where: { userId, endTime: null },
      include: { task: { select: { id: true, title: true } } },
    });
    if (active) {
      throw new BadRequestException(
        `Already tracking time on task "${active.task.title}". Stop it first.`,
      );
    }

    return this.prisma.timeEntry.create({
      data: { taskId, userId, startTime: new Date() },
      include: { task: { select: { id: true, title: true } } },
    });
  }

  async stopTimer(userId: string) {
    const active = await this.prisma.timeEntry.findFirst({
      where: { userId, endTime: null },
    });
    if (!active) throw new BadRequestException('No active timer found');

    const endTime = new Date();
    const durationSeconds = Math.round(
      (endTime.getTime() - active.startTime.getTime()) / 1000,
    );

    return this.prisma.timeEntry.update({
      where: { id: active.id },
      data: { endTime, durationSeconds },
      include: { task: { select: { id: true, title: true } } },
    });
  }

  async getUserEntries(userId: string, date?: string) {
    const where: any = { userId };
    if (date) {
      const start = new Date(date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      where.startTime = { gte: start, lt: end };
    }

    return this.prisma.timeEntry.findMany({
      where,
      include: { task: { select: { id: true, title: true } } },
      orderBy: { startTime: 'desc' },
    });
  }

  async getTaskEntries(taskId: string) {
    return this.prisma.timeEntry.findMany({
      where: { taskId },
      include: {
        user: { select: { id: true, fullName: true, avatarUrl: true } },
      },
      orderBy: { startTime: 'desc' },
    });
  }

  async getActiveTimer(userId: string) {
    return this.prisma.timeEntry.findFirst({
      where: { userId, endTime: null },
      include: { task: { select: { id: true, title: true } } },
    });
  }

  async getDailySummary(userId: string, date: string) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const entries = await this.prisma.timeEntry.findMany({
      where: {
        userId,
        startTime: { gte: start, lt: end },
        endTime: { not: null },
      },
      include: { task: { select: { id: true, title: true } } },
      orderBy: { startTime: 'asc' },
    });

    const totalSeconds = entries.reduce(
      (sum, e) => sum + (e.endTime ? e.durationSeconds : 0),
      0,
    );

    const perTask = entries.reduce(
      (acc, e) => {
        const id = e.task.id;
        if (!acc[id]) {
          acc[id] = { taskId: id, taskTitle: e.task.title, seconds: 0 };
        }
        acc[id].seconds += e.durationSeconds;
        return acc;
      },
      {} as Record<string, { taskId: string; taskTitle: string; seconds: number }>,
    );

    return {
      date,
      totalSeconds,
      totalHours: (totalSeconds / 3600).toFixed(2),
      entries: Object.values(perTask),
    };
  }
}
