import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTagDto, UpdateTagDto } from '../dto/tag.dto';

@Injectable()
export class TagsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByWorkspace(workspaceId: string) {
    return this.prisma.tag.findMany({
      where: { workspaceId },
      include: { _count: { select: { tasks: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async create(dto: CreateTagDto) {
    const existing = await this.prisma.tag.findUnique({
      where: { workspaceId_name: { workspaceId: dto.workspaceId, name: dto.name } },
    });
    if (existing) throw new ConflictException('Tag with this name already exists in the workspace');

    return this.prisma.tag.create({
      data: {
        name: dto.name,
        color: dto.color,
        workspaceId: dto.workspaceId,
      },
    });
  }

  async update(id: string, dto: UpdateTagDto) {
    const tag = await this.prisma.tag.findUnique({ where: { id } });
    if (!tag) throw new NotFoundException('Tag not found');

    return this.prisma.tag.update({
      where: { id },
      data: { name: dto.name, color: dto.color },
    });
  }

  async delete(id: string) {
    const tag = await this.prisma.tag.findUnique({ where: { id } });
    if (!tag) throw new NotFoundException('Tag not found');

    return this.prisma.tag.delete({ where: { id } });
  }
}
