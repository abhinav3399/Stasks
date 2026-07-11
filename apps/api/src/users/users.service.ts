import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmployeeDto } from '../dto/create-employee.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async createEmployee(dto: CreateEmployeeDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    return this.prisma.user.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        passwordHash,
        workspaceMemberships: {
          create: {
            workspaceId: dto.workspaceId,
            role: dto.role ?? 'MEMBER',
          },
        },
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        createdAt: true,
        workspaceMemberships: {
          select: {
            role: true,
            workspace: { select: { id: true, name: true } },
          },
        },
      },
    });
  }

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        email: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        avatarUrl: true,
        createdAt: true,
        workspaceMemberships: {
          select: {
            role: true,
            workspace: {
              select: { id: true, name: true },
            },
          },
        },
      },
      orderBy: { fullName: 'asc' },
    });
  }

  async searchByEmail(email: string, workspaceId?: string) {
    return this.prisma.user.findMany({
      where: {
        email: { contains: email },
        ...(workspaceId
          ? {
              workspaceMemberships: {
                some: { workspaceId },
              },
            }
          : {}),
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        avatarUrl: true,
      },
      take: 20,
    });
  }
}
