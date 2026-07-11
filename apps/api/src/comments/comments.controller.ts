import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CreateCommentDto, UpdateCommentDto } from '../dto/comment.dto';

@Controller('comments')
@UseGuards(JwtAuthGuard)
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  findByTask(@Query('taskId') taskId: string) {
    return this.commentsService.findByTask(taskId);
  }

  @Post()
  create(@Body() dto: CreateCommentDto, @CurrentUser('sub') userId: string) {
    return this.commentsService.create(dto, userId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCommentDto, @CurrentUser('sub') userId: string) {
    return this.commentsService.update(id, dto, userId);
  }

  @Delete(':id')
  delete(@Param('id') id: string, @CurrentUser('sub') userId: string) {
    return this.commentsService.delete(id, userId);
  }
}
