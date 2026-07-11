import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { EodService } from './eod.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('eod')
@UseGuards(JwtAuthGuard)
export class EodController {
  constructor(private readonly eodService: EodService) {}

  @Get('my')
  getMyEod(
    @CurrentUser('sub') userId: string,
    @Query('date') date?: string,
  ) {
    const targetDate = date || new Date().toISOString().split('T')[0];
    return this.eodService.getDailySummary(userId, targetDate);
  }

  @Get('team')
  getTeamEod(@Query('date') date?: string) {
    const targetDate = date || new Date().toISOString().split('T')[0];
    return this.eodService.getTeamSummary(targetDate);
  }
}
