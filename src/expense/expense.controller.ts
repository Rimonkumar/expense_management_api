import { Controller, Get, Post, Body, Query, ParseArrayPipe, Param, Patch, Delete } from '@nestjs/common';
import { ExpenseService } from './expense.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { QueryExpenseDto } from './dto/query-expense.dto';

@Controller('expenses')
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Post()
  async create(@Body() createExpenseDto: CreateExpenseDto) {
    const expense = await this.expenseService.create(createExpenseDto);
    return {
      message: 'Expense created successfully',
      result: expense,
    };
  }

  @Post('bulk')
  async bulkCreate(
    @Body(new ParseArrayPipe({ items: CreateExpenseDto }))
    createExpenseDtos: CreateExpenseDto[],
  ) {
    const expenses = await this.expenseService.bulkCreate(createExpenseDtos);
    return {
      message: `${expenses.length} expenses created successfully`,
      result: expenses,
    };
  }

  @Get()
  async findAll(@Query() queryDto: QueryExpenseDto) {
    const { expenses, total } = await this.expenseService.findAll(
      queryDto,
      queryDto.month,
      queryDto.categoryId,
      queryDto.userId,
      queryDto.email,
      queryDto.name,
      queryDto.startDate,
      queryDto.endDate,
    );
    return {
      message: 'Expenses fetched successfully',
      result: expenses,
      meta: {
        total,
        page: queryDto.page,
        limit: queryDto.limit,
      },
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const expense = await this.expenseService.findOne(id);
    return {
      message: 'Expense fetched successfully',
      result: expense,
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateExpenseDto: UpdateExpenseDto) {
    const expense = await this.expenseService.update(id, updateExpenseDto);
    return {
      message: 'Expense updated successfully',
      result: expense,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const expense = await this.expenseService.remove(id);
    return {
      message: 'Expense deleted successfully',
      result: expense,
    };
  }
}
