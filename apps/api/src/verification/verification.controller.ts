import { Controller, Get, Post, Param, Body, UseGuards } from '@nestjs/common';
import { VerificationService } from './verification.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('verification')
@UseGuards(JwtAuthGuard)
export class VerificationController {
  constructor(private readonly verificationService: VerificationService) {}

  @Get('pending')
  getPending() {
    return this.verificationService.getPending();
  }

  @Get('all')
  getAll() {
    return this.verificationService.getAll();
  }

  @Post(':taskId/approve')
  approve(@Param('taskId') taskId: string) {
    return this.verificationService.approve(taskId);
  }

  @Post(':taskId/reject')
  reject(@Param('taskId') taskId: string, @Body() body: { reason: string }) {
    return this.verificationService.reject(taskId, body.reason || 'No proof provided');
  }
}
