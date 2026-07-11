import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSpaceDto, UpdateSpaceDto } from '../dto/space.dto';

@Injectable()
export class SpacesService {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    const space = await this.prisma.space.findUnique({
      where: { id },
      include: {
        lists: {
          include: {
            _count: { select: { tasks: true } },
          },
        },
      },
    });
    if (!space) throw new NotFoundException('Space not found');
    return space;
  }

  async create(dto: CreateSpaceDto) {
    return this.prisma.space.create({
      data: {
        name: dto.name,
        icon: dto.icon ?? 'Hash',
        isPrivate: dto.isPrivate ?? false,
        workspaceId: dto.workspaceId,
      },
    });
  }

  async update(id: string, dto: UpdateSpaceDto) {
    await this.findById(id);
    return this.prisma.space.update({
      where: { id },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.icon !== undefined && { icon: dto.icon }),
        ...(dto.isPrivate !== undefined && { isPrivate: dto.isPrivate }),
      },
    });
  }

  async delete(id: string) {
    await this.findById(id);
    return this.prisma.space.delete({ where: { id } });
  }
}
