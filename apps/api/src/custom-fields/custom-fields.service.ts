import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomFieldDto, SetCustomFieldValueDto } from '../dto/custom-field.dto';

@Injectable()
export class CustomFieldsService {
  constructor(private readonly prisma: PrismaService) {}

  async findByList(listId: string) {
    const list = await this.prisma.list.findUnique({ where: { id: listId } });
    if (!list) throw new NotFoundException('List not found');

    return this.prisma.customField.findMany({
      where: { listId },
      orderBy: { id: 'asc' },
    });
  }

  async create(listId: string, dto: CreateCustomFieldDto) {
    const list = await this.prisma.list.findUnique({ where: { id: listId } });
    if (!list) throw new NotFoundException('List not found');

    return this.prisma.customField.create({
      data: {
        name: dto.name,
        type: dto.type ?? 'TEXT',
        listId,
      },
    });
  }

  async setValue(taskId: string, fieldId: string, dto: SetCustomFieldValueDto) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) throw new NotFoundException('Task not found');

    const field = await this.prisma.customField.findUnique({ where: { id: fieldId } });
    if (!field) throw new NotFoundException('Custom field not found');

    return this.prisma.customFieldValue.upsert({
      where: { taskId_fieldId: { taskId, fieldId } },
      create: { taskId, fieldId, value: dto.value },
      update: { value: dto.value },
    });
  }

  async delete(fieldId: string) {
    const field = await this.prisma.customField.findUnique({ where: { id: fieldId } });
    if (!field) throw new NotFoundException('Custom field not found');

    return this.prisma.customField.delete({ where: { id: fieldId } });
  }
}
