import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('tickets')
@UseGuards(JwtAuthGuard)
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get()
  findAll() {
    return this.ticketsService.findAll();
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.ticketsService.findById(id);
  }

  @Post()
  create(@Body() body: { title: string; description?: string; priority?: string }, @CurrentUser('sub') userId: string) {
    return this.ticketsService.create(body, userId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: { title?: string; description?: string; status?: string; priority?: string; assigneeId?: string }) {
    return this.ticketsService.update(id, body);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.ticketsService.delete(id);
  }
}
