import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WorkspaceRole } from '../common/enums';
import { CreateWorkspaceDto, UpdateWorkspaceDto, AddMemberDto, UpdateMemberDto } from '../dto/workspace.dto';

@Injectable()
export class WorkspacesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllForUser(userId: string) {
    return this.prisma.workspace.findMany({
      where: {
        members: { some: { userId } },
      },
      include: {
        owner: {
          select: { id: true, fullName: true, email: true, avatarUrl: true },
        },
        _count: { select: { members: true, spaces: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, userId: string) {
    const workspace = await this.prisma.workspace.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, fullName: true, email: true, avatarUrl: true },
        },
        members: {
          include: {
            user: {
              select: { id: true, fullName: true, email: true, avatarUrl: true },
            },
          },
        },
        spaces: {
          include: {
            lists: {
              include: {
                _count: { select: { tasks: true } },
              },
            },
          },
        },
        tags: true,
      },
    });

    if (!workspace) throw new NotFoundException('Workspace not found');

    const isMember = workspace.members.some((m: { userId: string }) => m.userId === userId);
    if (!isMember) throw new ForbiddenException('Not a member of this workspace');

    return workspace;
  }

  async getHierarchy(userId: string) {
    return this.prisma.workspace.findMany({
      where: {
        members: { some: { userId } },
      },
      include: {
        spaces: {
          include: {
            lists: {
              include: {
                _count: { select: { tasks: true } },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(dto: CreateWorkspaceDto, userId: string) {
    const slug = dto.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return this.prisma.workspace.create({
      data: {
        name: dto.name,
        slug,
        ownerId: userId,
        members: {
          create: {
            userId,
            role: WorkspaceRole.ADMIN,
          },
        },
      },
      include: {
        owner: {
          select: { id: true, fullName: true, email: true, avatarUrl: true },
        },
      },
    });
  }

  async update(id: string, dto: UpdateWorkspaceDto, userId: string) {
    await this.verifyRole(id, userId, [WorkspaceRole.ADMIN]);
    return this.prisma.workspace.update({
      where: { id },
      data: { name: dto.name },
    });
  }

  async addMember(id: string, dto: AddMemberDto, userId: string) {
    await this.verifyRole(id, userId, [WorkspaceRole.ADMIN]);

    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new NotFoundException('User not found with that email');

    return this.prisma.workspaceMembership.create({
      data: {
        workspaceId: id,
        userId: user.id,
        role: dto.role || WorkspaceRole.MEMBER,
      },
      include: {
        user: {
          select: { id: true, fullName: true, email: true, avatarUrl: true },
        },
      },
    });
  }

  async updateMember(id: string, memberId: string, dto: UpdateMemberDto, userId: string) {
    await this.verifyRole(id, userId, [WorkspaceRole.ADMIN]);
    return this.prisma.workspaceMembership.update({
      where: {
        workspaceId_userId: { workspaceId: id, userId: memberId },
      },
      data: { role: dto.role },
    });
  }

  async removeMember(id: string, memberId: string, userId: string) {
    await this.verifyRole(id, userId, [WorkspaceRole.ADMIN]);
    return this.prisma.workspaceMembership.delete({
      where: {
        workspaceId_userId: { workspaceId: id, userId: memberId },
      },
    });
  }

  async delete(id: string, userId: string) {
    await this.verifyRole(id, userId, [WorkspaceRole.ADMIN]);
    return this.prisma.workspace.delete({ where: { id } });
  }

  private async verifyRole(workspaceId: string, userId: string, allowedRoles: WorkspaceRole[]) {
    const membership = await this.prisma.workspaceMembership.findUnique({
      where: { workspaceId_userId: { workspaceId, userId } },
    });

    if (!membership) throw new ForbiddenException('Not a member of this workspace');
    if (!allowedRoles.includes(membership.role as WorkspaceRole)) {
      throw new ForbiddenException('Insufficient role permissions');
    }
  }
}
