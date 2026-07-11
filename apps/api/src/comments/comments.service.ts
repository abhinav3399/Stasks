import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateCommentDto, UpdateCommentDto } from '../dto/comment.dto';

@Injectable()
export class CommentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async findByTask(taskId: string) {
    return this.prisma.comment.findMany({
      where: { taskId, parentCommentId: null },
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
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateCommentDto, authorId: string) {
    const author = await this.prisma.user.findUnique({
      where: { id: authorId },
      select: { fullName: true },
    });

    const task = await this.prisma.task.findUnique({
      where: { id: dto.taskId },
      include: {
        assignees: { select: { userId: true } },
        creator: { select: { id: true } },
      },
    });
    if (!task) throw new NotFoundException('Task not found');

    const comment = await this.prisma.comment.create({
      data: {
        content: dto.content,
        taskId: dto.taskId,
        authorId,
        parentCommentId: dto.parentCommentId || null,
      },
      include: {
        author: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
      },
    });

    // Notify assignees (except the commenter)
    const notifyIds = new Set<string>();
    task.assignees.forEach((a) => notifyIds.add(a.userId));
    if (task.creatorId) notifyIds.add(task.creatorId);
    notifyIds.delete(authorId);

    for (const userId of notifyIds) {
      this.notifications.createNotification({
        userId,
        type: 'info',
        title: 'New Comment',
        description: `${author?.fullName || 'Someone'} commented on "${task.title}"`,
        link: `/task/${dto.taskId}`,
      });
    }

    return comment;
  }

  async update(id: string, dto: UpdateCommentDto, userId: string) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.authorId !== userId) throw new ForbiddenException('You can only edit your own comments');

    return this.prisma.comment.update({
      where: { id },
      data: { content: dto.content },
      include: {
        author: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
      },
    });
  }

  async delete(id: string, userId: string) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });
    if (!comment) throw new NotFoundException('Comment not found');
    if (comment.authorId !== userId) throw new ForbiddenException('You can only delete your own comments');

    return this.prisma.comment.delete({ where: { id } });
  }
}
