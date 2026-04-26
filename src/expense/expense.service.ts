import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Expense, ExpenseDocument } from './schema/expense.schema';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { QueryExpenseDto } from './dto/query-expense.dto';
import { Category, CategoryDocument } from '../category/schema/category.schema';

@Injectable()
export class ExpenseService {
  constructor(
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  async create(createExpenseDto: CreateExpenseDto, userId: string): Promise<Expense> {
    const category = await this.categoryModel.findOne({ 
      _id: createExpenseDto.categoryId || null, 
      userId, 
      isDeleted: false 
    });
    
    // If using categoryName in Smart Create
    let catId = createExpenseDto.categoryId;
    if (createExpenseDto.categoryName && !catId) {
      const foundCat = await this.categoryModel.findOne({
        name: new RegExp(createExpenseDto.categoryName, 'i'),
        userId,
        isDeleted: false
      });
      if (foundCat) catId = foundCat._id.toString();
    }

    if (!catId) {
      throw new NotFoundException('Category not found or deleted');
    }

    const createdExpense = new this.expenseModel({
      ...createExpenseDto,
      categoryId: catId,
      userId,
    });
    return createdExpense.save();
  }

  async findAll(
    queryDto: QueryExpenseDto,
    userId: string,
  ): Promise<{ expenses: Expense[]; total: number }> {
    const { 
      page = 1, 
      limit = 10, 
      month, 
      categoryId, 
      startDate, 
      endDate,
      minAmount,
      maxAmount,
      paymentMethod,
      q,
      sortBy = 'date',
      sortOrder = 'desc'
    } = queryDto;
    
    const skip = (page - 1) * limit;

    const query: any = { userId, isDeleted: false };

    // Date Filtering
    if (month) {
      const [year, m] = month.split('-').map(Number);
      const start = new Date(year, m - 1, 1);
      const end = new Date(year, m, 0, 23, 59, 59);
      query.date = { $gte: start, $lte: end };
    } else if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    if (categoryId) query.categoryId = categoryId;
    if (paymentMethod) query.paymentMethod = paymentMethod;

    // Amount range
    if (minAmount || maxAmount) {
      query.amount = {};
      if (minAmount) query.amount.$gte = Number(minAmount);
      if (maxAmount) query.amount.$lte = Number(maxAmount);
    }

    // Search query (title or note)
    if (q) {
      query.$or = [
        { title: new RegExp(q, 'i') },
        { note: new RegExp(q, 'i') },
      ];
    }

    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const [expenses, total] = await Promise.all([
      this.expenseModel
        .find(query)
        .populate('categoryId', 'name slug')
        .populate('userId', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean() // Better performance
        .exec(),
      this.expenseModel.countDocuments(query),
    ]);

    return { expenses, total };
  }

  async exportSummary(month: string, userId: string) {
    const [year, m] = month.split('-').map(Number);
    const start = new Date(year, m - 1, 1);
    const end = new Date(year, m, 0, 23, 59, 59);

    const expenses = await this.expenseModel
      .find({
        userId,
        isDeleted: false,
        date: { $gte: start, $lte: end },
      })
      .populate('categoryId', 'name')
      .sort({ date: -1 })
      .lean()
      .exec();

    return expenses;
  }

  async findOne(id: string, userId: string): Promise<Expense> {
    const expense = await this.expenseModel
      .findOne({ _id: id, userId, isDeleted: false })
      .populate('categoryId', 'name slug')
      .populate('userId', 'name email')
      .exec();
    
    if (!expense) {
      throw new NotFoundException('Expense not found');
    }
    return expense;
  }

  async update(id: string, updateExpenseDto: UpdateExpenseDto, userId: string): Promise<Expense> {
    const updateData: any = { ...updateExpenseDto };

    // Smart ID Resolution for Update
    if (updateExpenseDto.categoryName && !updateExpenseDto.categoryId) {
      const category = await this.categoryModel.findOne({
        name: new RegExp(updateExpenseDto.categoryName, 'i'),
        userId,
        isDeleted: false
      });
      if (category) updateData.categoryId = category._id;
    }

    const updatedExpense = await this.expenseModel
      .findOneAndUpdate({ _id: id, userId, isDeleted: false }, updateData, { new: true })
      .populate('categoryId', 'name slug')
      .populate('userId', 'name email')
      .exec();
    
    if (!updatedExpense) {
      throw new NotFoundException('Expense not found');
    }
    return updatedExpense;
  }

  async remove(id: string, userId: string): Promise<Expense> {
    const deletedExpense = await this.expenseModel
      .findOneAndUpdate({ _id: id, userId, isDeleted: false }, { isDeleted: true }, { new: true })
      .exec();
    
    if (!deletedExpense) {
      throw new NotFoundException('Expense not found');
    }
    return deletedExpense;
  }

  async bulkCreate(createExpenseDtos: CreateExpenseDto[], userId: string): Promise<Expense[]> {
    const finalExpenses = await Promise.all(
      createExpenseDtos.map(async (dto) => {
        const expenseData: any = { ...dto, userId };

        // Resolve Category Name to ID (within user's scope)
        if (dto.categoryName && !dto.categoryId) {
          const category = await this.categoryModel.findOne({
            name: new RegExp(dto.categoryName, 'i'),
            userId,
            isDeleted: false
          });
          if (category) expenseData.categoryId = category._id;
        }

        return expenseData;
      }),
    );

    return this.expenseModel.insertMany(finalExpenses) as any;
  }
}
