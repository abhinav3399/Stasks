import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateListDto, UpdateListDto } from '../dto/list.dto';

@Injectable()
export class ListsService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    const list = await this.prisma.list.findUnique({
      where: { id },
      include: {
        tasks: {
          include: {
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
            customFieldValues: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        customFields: true,
      },
    });
    if (!list) throw new NotFoundException('List not found');
    return list;
  }

  async getTasks(listId: string) {
    const list = await this.prisma.list.findUnique({ where: { id: listId } });
    if (!list) throw new NotFoundException('List not found');

    const [tasks, customFields] = await Promise.all([
      this.prisma.task.findMany({
        where: { listId },
        include: {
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
          customFieldValues: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.customField.findMany({
        where: { listId },
        orderBy: { id: 'asc' },
      }),
    ]);

    return { tasks, customFields };
  }

  async create(dto: CreateListDto) {
    return this.prisma.list.create({
      data: {
        name: dto.name,
        spaceId: dto.spaceId,
      },
    });
  }

  async update(id: string, dto: UpdateListDto) {
    await this.findById(id);
    return this.prisma.list.update({
      where: { id },
      data: { name: dto.name },
    });
  }

  async delete(id: string) {
    await this.findById(id);
    return this.prisma.list.delete({ where: { id } });
  }
}
