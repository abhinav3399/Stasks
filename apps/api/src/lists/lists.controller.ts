import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ListsService } from './lists.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateListDto, UpdateListDto } from '../dto/list.dto';

@Controller('lists')
@UseGuards(JwtAuthGuard)
export class ListsController {
  constructor(private readonly listsService: ListsService) {}

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.listsService.findById(id);
  }

  @Get(':id/tasks')
  getTasks(@Param('id') id: string) {
    return this.listsService.getTasks(id);
  }

  @Post()
  create(@Body() dto: CreateListDto) {
    return this.listsService.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateListDto) {
    return this.listsService.update(id, dto);
  }

  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.listsService.delete(id);
  }
}
