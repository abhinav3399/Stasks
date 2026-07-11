import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VerificationService {
  constructor(private readonly prisma: PrismaService) {}

  async getPending() {
    return this.prisma.task.findMany({
      where: { verificationStatus: 'PENDING' },
      include: {
        creator: { select: { id: true, fullName: true, avatarUrl: true } },
        assignees: {
          include: { user: { select: { id: true, fullName: true, email: true, avatarUrl: true } } },
        },
        list: { select: { id: true, name: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getAll() {
    return this.prisma.task.findMany({
      where: {
        verificationStatus: { in: ['PENDING', 'VERIFIED', 'REJECTED'] },
      },
      include: {
        creator: { select: { id: true, fullName: true, avatarUrl: true } },
        assignees: {
          include: { user: { select: { id: true, fullName: true, email: true, avatarUrl: true } } },
        },
        list: { select: { id: true, name: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async approve(taskId: string) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');

    return this.prisma.task.update({
      where: { id: taskId },
      data: { verificationStatus: 'VERIFIED', rejectionReason: null },
      include: {
        creator: { select: { id: true, fullName: true, avatarUrl: true } },
        assignees: {
          include: { user: { select: { id: true, fullName: true, email: true, avatarUrl: true } } },
        },
      },
    });
  }

  async reject(taskId: string, reason: string) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');

    return this.prisma.task.update({
      where: { id: taskId },
      data: { verificationStatus: 'REJECTED', rejectionReason: reason, status: 'TODO' },
      include: {
        creator: { select: { id: true, fullName: true, avatarUrl: true } },
        assignees: {
          include: { user: { select: { id: true, fullName: true, email: true, avatarUrl: true } } },
        },
      },
    });
  }
}
