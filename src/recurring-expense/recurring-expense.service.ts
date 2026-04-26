import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { RecurringExpense, RecurringExpenseDocument } from './schema/recurring-expense.schema';
import { Expense, ExpenseDocument } from '../expense/schema/expense.schema';
import dayjs from 'dayjs';

@Injectable()
export class RecurringExpenseService {
  private readonly logger = new Logger(RecurringExpenseService.name);

  constructor(
    @InjectModel(RecurringExpense.name) private recurringModel: Model<RecurringExpenseDocument>,
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
  ) {}

  async create(dto: any, userId: string) {
    const nextRunDate = new Date(dto.startDate);
    const recurring = new this.recurringModel({
      ...dto,
      userId,
      nextRunDate,
    });
    return recurring.save();
  }

  async findAll(userId: string) {
    return this.recurringModel.find({ userId, isActive: true }).exec();
  }

  async remove(id: string, userId: string) {
    return this.recurringModel.findOneAndDelete({ _id: id, userId }).exec();
  }

  // Cron Job: Every day at 00:10
  @Cron('10 0 * * *')
  async handleRecurringExpenses() {
    this.logger.log('Running recurring expenses worker...');
    const now = dayjs();
    
    // Find due recurring expenses
    const dueExpenses = await this.recurringModel.find({
      isActive: true,
      nextRunDate: { $lte: now.toDate() },
      $or: [{ endDate: { $exists: false } }, { endDate: { $gte: now.toDate() } }],
    });

    for (const recur of dueExpenses) {
      await this.processRecurrence(recur);
    }
  }

  private async processRecurrence(recur: RecurringExpenseDocument) {
    let nextRun = dayjs(recur.nextRunDate);
    const now = dayjs();
    const maxCatchUpDays = 7;
    let processedCount = 0;

    // Catch-up logic (max 7 days)
    while (nextRun.isBefore(now) || nextRun.isSame(now, 'day')) {
      if (processedCount >= maxCatchUpDays) break;

      const idempotencyKey = `${recur._id}-${nextRun.format('YYYY-MM-DD')}`;
      
      try {
        // Create actual expense
        await this.expenseModel.create({
          title: recur.title,
          amount: recur.amount,
          categoryId: recur.categoryId,
          userId: recur.userId,
          date: nextRun.toDate(),
          recurringId: recur._id.toString(),
          idempotencyKey,
        });
        this.logger.log(`Created recurring expense: ${recur.title} for date ${nextRun.format('YYYY-MM-DD')}`);
      } catch (error) {
        // If error code 11000, it means duplicate, just ignore and move to next
        if (error.code !== 11000) {
          this.logger.error(`Failed to create recurring expense: ${error.message}`);
        }
      }

      // Update nextRun date based on cadence
      if (recur.cadence === 'daily') nextRun = nextRun.add(1, 'day');
      else if (recur.cadence === 'weekly') nextRun = nextRun.add(1, 'week');
      else if (recur.cadence === 'monthly') nextRun = nextRun.add(1, 'month');

      processedCount++;
    }

    // Update the record with the new nextRunDate
    await this.recurringModel.findByIdAndUpdate(recur._id, {
      nextRunDate: nextRun.toDate(),
    });
  }

  // On Module Init: Run catch-up immediately if missed
  async onModuleInit() {
    this.logger.log('Initializing RecurringExpense worker catch-up...');
    await this.handleRecurringExpenses();
  }
}
