import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Expense, ExpenseDocument } from '../expense/schema/expense.schema';
import { Budget, BudgetDocument } from '../budget/schema/budget.schema';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
    @InjectModel(Budget.name) private budgetModel: Model<BudgetDocument>,
  ) {}

  async getSummary(month: string, userId: string) {
    const [year, m] = month.split('-').map(Number);
    const startDate = new Date(year, m - 1, 1);
    const endDate = new Date(year, m, 0, 23, 59, 59);
    const daysInMonth = endDate.getDate();

    // 1. Advanced Facet Aggregation
    const summaryData = await this.expenseModel.aggregate([
      {
        $match: {
          userId: new Types.ObjectId(userId),
          isDeleted: false,
          date: { $gte: startDate, $lte: endDate },
        },
      },
      {
        $facet: {
          overall: [
            {
              $group: {
                _id: null,
                total: { $sum: '$amount' },
                daysTracked: { $addToSet: { $dayOfMonth: '$date' } },
              },
            },
          ],
          byCategory: [
            {
              $group: {
                _id: '$categoryId',
                total: { $sum: '$amount' },
                count: { $sum: 1 },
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
            { $unwind: '$category' },
            {
              $project: {
                categoryId: '$_id',
                name: '$category.name',
                total: 1,
                count: 1,
                _id: 0,
              },
            },
          ],
          byPaymentMethod: [
            { $group: { _id: '$paymentMethod', total: { $sum: '$amount' } } },
            { $project: { method: '$_id', total: 1, _id: 0 } },
          ],
          topItems: [
            { $sort: { amount: -1 } },
            { $limit: 5 },
            {
              $lookup: {
                from: 'categories',
                localField: 'categoryId',
                foreignField: '_id',
                as: 'cat',
              },
            },
            { $unwind: '$cat' },
            {
              $project: {
                expenseId: '$_id',
                title: 1,
                amount: 1,
                date: 1,
                categoryName: '$cat.name',
                _id: 0,
              },
            },
          ],
        },
      },
    ]);

    const facet = summaryData[0];
    const totalSpent = facet.overall[0]?.total || 0;
    const daysTracked = facet.overall[0]?.daysTracked?.length || 0;
    const averagePerDay = daysTracked > 0 ? totalSpent / daysTracked : 0;

    // 2. Budget Logic & Alerts
    const budgets = await this.budgetModel.find({ month, userId }).lean();
    const overallBudget = budgets.find(b => !b.categoryId);
    const alerts: string[] = [];

    // Unusual Spend Spike Detection (Simple logic: if any single item > 50% of total)
    facet.topItems.forEach(item => {
      if (totalSpent > 0 && item.amount > totalSpent * 0.5) {
        alerts.push(`Unusual spike detected: "${item.title}" accounts for over 50% of monthly spend.`);
      }
    });

    const overallStats = overallBudget ? {
      limit: overallBudget.limit,
      remaining: Math.max(0, overallBudget.limit - totalSpent),
      overrun: totalSpent > overallBudget.limit
    } : null;

    if (overallStats?.overrun) alerts.push('Overall monthly budget exceeded!');

    const categorySummary = facet.byCategory.map(cat => {
      const budget = budgets.find(b => b.categoryId?.toString() === cat.categoryId.toString());
      const percent = totalSpent > 0 ? (cat.total / totalSpent) * 100 : 0;
      
      let budgetInfo: any = null;
      if (budget) {
        const overrun = cat.total > budget.limit;
        if (overrun) alerts.push(`Budget exceeded for category: ${cat.name}`);
        budgetInfo = { limit: budget.limit, overrun };
      }

      return { ...cat, percent: Number(percent.toFixed(2)), budget: budgetInfo };
    });

    return {
      overall: { total: totalSpent, averagePerDay: Number(averagePerDay.toFixed(2)), daysTracked },
      byCategory: categorySummary,
      byPaymentMethod: facet.byPaymentMethod,
      topItems: facet.topItems,
      budget: { overall: overallStats, byCategory: budgets.filter(b => b.categoryId) },
      alerts,
    };
  }

  async getTrend(from: string, to: string, userId: string) {
    const [fYear, fMonth] = from.split('-').map(Number);
    const [tYear, tMonth] = to.split('-').map(Number);
    const start = new Date(fYear, fMonth - 1, 1);
    const end = new Date(tYear, tMonth, 0, 23, 59, 59);

    const trends = await this.expenseModel.aggregate([
      {
        $match: {
          userId: new Types.ObjectId(userId),
          isDeleted: false,
          date: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Compute Moving Average (3-month window)
    const result = trends.map((item, index, self) => {
      const window = self.slice(Math.max(0, index - 2), index + 1);
      const avg = window.reduce((sum, curr) => sum + curr.total, 0) / window.length;
      return {
        month: item._id,
        total: item.total,
        count: item.count,
        movingAverage: Number(avg.toFixed(2)),
      };
    });

    return result;
  }
}
