import { Controller, Get, Post, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { CustomFieldsService } from './custom-fields.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateCustomFieldDto, SetCustomFieldValueDto } from '../dto/custom-field.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class CustomFieldsController {
  constructor(private readonly customFieldsService: CustomFieldsService) {}

  @Get('lists/:listId/custom-fields')
  findByList(@Param('listId') listId: string) {
    return this.customFieldsService.findByList(listId);
  }

  @Post('lists/:listId/custom-fields')
  create(@Param('listId') listId: string, @Body() dto: CreateCustomFieldDto) {
    return this.customFieldsService.create(listId, dto);
  }

  @Post('tasks/:taskId/custom-fields/:fieldId')
  setValue(
    @Param('taskId') taskId: string,
    @Param('fieldId') fieldId: string,
    @Body() dto: SetCustomFieldValueDto,
  ) {
    return this.customFieldsService.setValue(taskId, fieldId, dto);
  }

  @Delete('custom-fields/:id')
  delete(@Param('id') id: string) {
    return this.customFieldsService.delete(id);
  }
}
