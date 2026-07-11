import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { WorkspacesService } from './workspaces.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateWorkspaceDto, UpdateWorkspaceDto, AddMemberDto, UpdateMemberDto } from '../dto/workspace.dto';

@Controller('workspaces')
@UseGuards(JwtAuthGuard)
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Get()
  findAll(@CurrentUser('sub') userId: string) {
    return this.workspacesService.findAllForUser(userId);
  }

  @Get('hierarchy')
  getHierarchy(@CurrentUser('sub') userId: string) {
    return this.workspacesService.getHierarchy(userId);
  }

  @Get(':id')
  findById(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.workspacesService.findById(id, userId);
  }

  @Post()
  create(@Body() dto: CreateWorkspaceDto, @CurrentUser('sub') userId: string) {
    return this.workspacesService.create(dto, userId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateWorkspaceDto, @CurrentUser('sub') userId: string) {
    return this.workspacesService.update(id, dto, userId);
  }

  @Post(':id/members')
  addMember(@Param('id') id: string, @Body() dto: AddMemberDto, @CurrentUser('sub') userId: string) {
    return this.workspacesService.addMember(id, dto, userId);
  }

  @Put(':id/members/:memberId')
  updateMember(
    @Param('id') id: string,
    @Param('memberId') memberId: string,
    @Body() dto: UpdateMemberDto,
    @CurrentUser('sub') userId: string,
  ) {
    return this.workspacesService.updateMember(id, memberId, dto, userId);
  }

  @Delete(':id/members/:memberId')
  removeMember(@Param('id') id: string, @Param('memberId') memberId: string, @CurrentUser('sub') userId: string) {
    return this.workspacesService.removeMember(id, memberId, userId);
  }

  @Delete(':id')
  delete(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.workspacesService.delete(id, userId);
  }
}
