import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Expense, ExpenseDocument } from '../expense/schema/expense.schema';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
  ) {}

  async getMonthlySummary(month: string) {
    const [year, m] = month.split('-').map(Number);
    const startDate = new Date(year, m - 1, 1);
    const endDate = new Date(year, m, 0, 23, 59, 59);

    const summary = await this.expenseModel.aggregate([
      {
        $match: {
          date: { $gte: startDate, $lte: endDate },
          isDeleted: false,
        },
      },
      {
        $facet: {
          totalExpense: [
            {
              $group: {
                _id: null,
                total: { $sum: '$amount' },
              },
            },
          ],
          categoryWiseTotal: [
            {
              $group: {
                _id: '$categoryId',
                total: { $sum: '$amount' },
              },
            },
            {
              $lookup: {
                from: 'categories',
                localField: '_id',
                foreignField: '_id',
                as: 'category',
              },
            },
            {
              $unwind: '$category',
            },
            {
              $project: {
                _id: 1,
                total: 1,
                categoryName: '$category.name',
              },
            },
          ],
          userWiseTotal: [
            {
              $group: {
                _id: '$userId',
                total: { $sum: '$amount' },
              },
            },
            {
              $lookup: {
                from: 'users',
                localField: '_id',
                foreignField: '_id',
                as: 'user',
              },
            },
            {
              $unwind: '$user',
            },
            {
              $project: {
                userId: '$_id',
                userName: '$user.name',
                userEmail: '$user.email',
                total: 1,
                _id: 0,
              },
            },
          ],
        },
      },
    ]);

    const result = summary[0];
    return {
      totalExpense: result.totalExpense[0]?.total || 0,
      categoryWiseTotal: result.categoryWiseTotal,
      userWiseTotal: result.userWiseTotal,
    };
  }
}
