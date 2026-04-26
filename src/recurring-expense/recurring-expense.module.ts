import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RecurringExpenseService } from './recurring-expense.service';
import { RecurringExpenseController } from './recurring-expense.controller';
import { RecurringExpense, RecurringExpenseSchema } from './schema/recurring-expense.schema';
import { Expense, ExpenseSchema } from '../expense/schema/expense.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: RecurringExpense.name, schema: RecurringExpenseSchema },
      { name: Expense.name, schema: ExpenseSchema },
    ]),
  ],
  providers: [RecurringExpenseService],
  controllers: [RecurringExpenseController],
})
export class RecurringExpenseModule {}
