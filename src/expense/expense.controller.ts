import { Controller, Get, Post, Body, Query, ParseArrayPipe, Param, Patch, Delete, UseGuards, Req, Res, Put } from '@nestjs/common';
import { ExpenseService } from './expense.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { QueryExpenseDto } from './dto/query-expense.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('expenses')
@UseGuards(JwtAuthGuard)
export class ExpenseController {
  constructor(private readonly expenseService: ExpenseService) {}

  @Post()
  async create(@Body() createExpenseDto: CreateExpenseDto, @Req() req: any) {
    const expense = await this.expenseService.create(createExpenseDto, req.user.userId);
    return {
      message: 'Expense created successfully',
      result: expense,
    };
  }

  @Post('bulk')
  async bulkCreate(
    @Body(new ParseArrayPipe({ items: CreateExpenseDto }))
    createExpenseDtos: CreateExpenseDto[],
    @Req() req: any
  ) {
    const expenses = await this.expenseService.bulkCreate(createExpenseDtos, req.user.userId);
    return {
      message: `${expenses.length} expenses created successfully`,
      result: expenses,
    };
  }

  @Get()
  async findAll(@Query() queryDto: QueryExpenseDto, @Req() req: any) {
    const { expenses, total } = await this.expenseService.findAll(
      queryDto,
      req.user.userId,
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

  @Get('export')
  async export(@Query('month') month: string, @Req() req: any, @Res() res: any) {
    const expenses = await this.expenseService.exportSummary(month, req.user.userId);
    
    const filename = `expenses-${month}.json`;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    
    return res.send(expenses);
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Req() req: any) {
    const expense = await this.expenseService.findOne(id, req.user.userId);
    return {
      message: 'Expense fetched successfully',
      result: expense,
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateExpenseDto: UpdateExpenseDto, @Req() req: any) {
    const expense = await this.expenseService.update(id, updateExpenseDto, req.user.userId);
    return {
      message: 'Expense updated successfully',
      result: expense,
    };
  }

  @Put(':id')
  async updatePut(@Param('id') id: string, @Body() updateExpenseDto: UpdateExpenseDto, @Req() req: any) {
    const expense = await this.expenseService.update(id, updateExpenseDto, req.user.userId);
    return {
      message: 'Expense updated successfully',
      result: expense,
    };
  }

  @Put(':id/receipt')
  async attachReceipt(
    @Param('id') id: string,
    @Body() receiptData: any,
    @Req() req: any
  ) {
    const expense = await this.expenseService.update(id, { receipt: receiptData }, req.user.userId);
    return {
      message: 'Receipt attached successfully',
      result: expense,
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @Req() req: any) {
    const expense = await this.expenseService.remove(id, req.user.userId);
    return {
      message: 'Expense deleted successfully',
      result: expense,
    };
  }
}
