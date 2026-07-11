import { Controller, Get, Post, Param, Query, UseGuards } from '@nestjs/common';
import { TimeTrackingService } from './time-tracking.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { GetTimeEntriesQueryDto } from '../dto/time-entry.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class TimeTrackingController {
  constructor(private readonly timeTrackingService: TimeTrackingService) {}

  @Post('tasks/:taskId/timer/start')
  startTimer(@Param('taskId') taskId: string, @CurrentUser('sub') userId: string) {
    return this.timeTrackingService.startTimer(taskId, userId);
  }

  @Post('tasks/:taskId/timer/stop')
  stopTimer(@Param('taskId') _taskId: string, @CurrentUser('sub') userId: string) {
    return this.timeTrackingService.stopTimer(userId);
  }

  @Get('timer/active')
  getActiveTimer(@CurrentUser('sub') userId: string) {
    return this.timeTrackingService.getActiveTimer(userId);
  }

  @Get('users/me/time-entries')
  getUserEntries(
    @CurrentUser('sub') userId: string,
    @Query() query: GetTimeEntriesQueryDto,
  ) {
    return this.timeTrackingService.getUserEntries(userId, query.date);
  }

  @Get('users/me/time-entries/summary')
  getDailySummary(
    @CurrentUser('sub') userId: string,
    @Query() query: GetTimeEntriesQueryDto,
  ) {
    const date = query.date || new Date().toISOString().split('T')[0];
    return this.timeTrackingService.getDailySummary(userId, date);
  }

  @Get('tasks/:taskId/time-entries')
  getTaskEntries(@Param('taskId') taskId: string) {
    return this.timeTrackingService.getTaskEntries(taskId);
  }
}
