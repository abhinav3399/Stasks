import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.ticket.findMany({
      include: {
        creator: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
      },
    });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return ticket;
  }

  async create(dto: { title: string; description?: string; priority?: string }, creatorId: string) {
    return this.prisma.ticket.create({
      data: {
        title: dto.title,
        description: dto.description,
        priority: dto.priority || 'MEDIUM',
        creatorId,
      },
      include: {
        creator: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
      },
    });
  }

  async update(id: string, dto: { title?: string; description?: string; status?: string; priority?: string; assigneeId?: string }) {
    await this.findById(id);
    return this.prisma.ticket.update({
      where: { id },
      data: dto,
      include: {
        creator: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
        assignee: { select: { id: true, fullName: true, email: true, avatarUrl: true } },
      },
    });
  }

  async delete(id: string) {
    await this.findById(id);
    return this.prisma.ticket.delete({ where: { id } });
  }
}
