import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateTaskDto, UpdateTaskDto } from '../dto/task.dto';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async findById(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        list: {
          select: { id: true, name: true, spaceId: true },
        },
        assignees: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, avatarUrl: true },
            },
          },
        },
        tags: {
          include: { tag: true },
        },
        creator: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
        comments: {
          include: {
            author: {
              select: { id: true, fullName: true, avatarUrl: true },
            },
            replies: {
              include: {
                author: {
                  select: { id: true, fullName: true, avatarUrl: true },
                },
              },
              orderBy: { createdAt: 'asc' },
            },
          },
          where: { parentCommentId: null },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async create(dto: CreateTaskDto, creatorId: string) {
    const { assigneeIds, tagIds, ...taskData } = dto;

    const creator = await this.prisma.user.findUnique({
      where: { id: creatorId },
      select: { fullName: true },
    });

    const task = await this.prisma.task.create({
      data: {
        ...taskData,
        creatorId,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        assignees: assigneeIds?.length
          ? { create: assigneeIds.map((userId) => ({ userId })) }
          : undefined,
        tags: tagIds?.length
          ? { create: tagIds.map((tagId) => ({ tagId })) }
          : undefined,
      },
      include: {
        assignees: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, avatarUrl: true },
            },
          },
        },
        tags: { include: { tag: true } },
        creator: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });

    if (assigneeIds?.length) {
      for (const assigneeId of assigneeIds) {
        this.notifications.createNotification({
          userId: assigneeId,
          type: 'info',
          title: 'New Task Assigned',
          description: `${creator?.fullName || 'Someone'} assigned you "${task.title}"`,
          link: `/task/${task.id}`,
        });
      }
    }

    return task;
  }

  async update(id: string, dto: UpdateTaskDto) {
    const oldTask = await this.findById(id);

    const { assigneeIds, tagIds, ...taskData } = dto;

    // Auto PC verification: reject if no proof, approve if proof attached
    let skipStatus = false;
    if (taskData.status === 'DONE') {
      const current = await this.prisma.task.findUnique({ where: { id }, select: { proofUrl: true } });
      if (current?.proofUrl) {
        taskData.verificationStatus = 'VERIFIED';
      } else {
        taskData.verificationStatus = 'REJECTED';
        taskData.rejectionReason = 'No proof attached — please attach a screenshot or evidence and resubmit.';
        skipStatus = true;
      }
    }

    if (assigneeIds !== undefined) {
      await this.prisma.taskAssignee.deleteMany({ where: { taskId: id } });
    }

    if (tagIds !== undefined) {
      await this.prisma.taskTag.deleteMany({ where: { taskId: id } });
    }

    const updateData: any = { ...taskData, dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined };
    if (skipStatus) {
      delete updateData.status;
    }

    const updated = await this.prisma.task.update({
      where: { id },
      data: {
        ...updateData,
        assignees: assigneeIds
          ? { create: assigneeIds.map((userId) => ({ userId })) }
          : undefined,
        tags: tagIds
          ? { create: tagIds.map((tagId) => ({ tagId })) }
          : undefined,
      },
      include: {
        assignees: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, avatarUrl: true },
            },
          },
        },
        tags: { include: { tag: true } },
      },
    });

    // Notify assignees of status change
    if (taskData.status && taskData.status !== oldTask.status) {
      const assigneeIdsList = oldTask.assignees.map((a) => a.user.id);
      for (const assigneeId of assigneeIdsList) {
        this.notifications.createNotification({
          userId: assigneeId,
          type: taskData.status === 'DONE' ? 'success' : 'alert',
          title: `Task ${taskData.status === 'DONE' ? 'Completed' : 'Status Changed'}`,
          description: `"${updated.title}" moved to ${taskData.status}`,
          link: `/task/${id}`,
        });
      }
    }

    return updated;
  }

  async delete(id: string) {
    await this.findById(id);
    return this.prisma.task.delete({ where: { id } });
  }
}
