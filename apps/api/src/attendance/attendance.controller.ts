import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller()
@UseGuards(JwtAuthGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('attendance/clock-in')
  clockIn(@CurrentUser('sub') userId: string) {
    return this.attendanceService.clockIn(userId);
  }

  @Post('attendance/clock-out')
  clockOut(@CurrentUser('sub') userId: string) {
    return this.attendanceService.clockOut(userId);
  }

  @Get('attendance/my')
  getMyAttendance(
    @CurrentUser('sub') userId: string,
    @Query('date') date?: string,
  ) {
    const targetDate = date || new Date().toISOString().split('T')[0];
    return this.attendanceService.getUserAttendance(userId, targetDate);
  }
}
