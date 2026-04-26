import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { RecurringExpenseService } from './recurring-expense.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('recurring-expenses')
@UseGuards(JwtAuthGuard)
export class RecurringExpenseController {
  constructor(private readonly recurringService: RecurringExpenseService) {}

  @Post()
  async create(@Body() dto: any, @Req() req: any) {
    return this.recurringService.create(dto, req.user.userId);
  }

  @Get()
  async findAll(@Req() req: any) {
    return this.recurringService.findAll(req.user.userId);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    return this.recurringService.remove(id, req.user.userId);
  }
}
