import { Controller, Get, Post, Body, Param, Patch, Delete, Query, UseGuards, Req, Put } from '@nestjs/common';
import { BudgetService } from './budget.service';
import { CreateBudgetDto, UpdateBudgetDto } from './dto/budget.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('budgets')
@UseGuards(JwtAuthGuard)
export class BudgetController {
  constructor(private readonly budgetService: BudgetService) {}

  @Post()
  async create(@Body() createBudgetDto: CreateBudgetDto, @Req() req: any) {
    const budget = await this.budgetService.create(createBudgetDto, req.user.userId);
    return {
      message: 'Budget set successfully',
      result: budget,
    };
  }

  @Get()
  async findAll(@Query('month') month: string, @Req() req: any) {
    const budgets = await this.budgetService.findAll(month, req.user.userId);
    return {
      message: 'Budgets fetched successfully',
      result: budgets,
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateBudgetDto: UpdateBudgetDto, @Req() req: any) {
    const budget = await this.budgetService.update(id, updateBudgetDto, req.user.userId);
    return {
      message: 'Budget updated successfully',
      result: budget,
    };
  }

  @Put(':id')
  async updatePut(@Param('id') id: string, @Body() updateBudgetDto: UpdateBudgetDto, @Req() req: any) {
    const budget = await this.budgetService.update(id, updateBudgetDto, req.user.userId);
    return {
      message: 'Budget updated successfully',
      result: budget,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    const budget = await this.budgetService.remove(id, req.user.userId);
    return {
      message: 'Budget deleted successfully',
      result: budget,
    };
  }
}
