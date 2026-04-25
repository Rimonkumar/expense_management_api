import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ExpenseController } from './expense.controller';
import { ExpenseService } from './expense.service';
import { Expense, ExpenseSchema } from './schema/expense.schema';
import { CategoryModule } from '../category/category.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Expense.name, schema: ExpenseSchema }]),
    CategoryModule,
  ],
  controllers: [ExpenseController],
  providers: [ExpenseService],
  exports: [MongooseModule, ExpenseService],
})
export class ExpenseModule {}
