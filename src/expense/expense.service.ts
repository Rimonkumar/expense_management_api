import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Expense, ExpenseDocument } from './schema/expense.schema';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { PaginationDto } from '../common/dto/pagination.dto';
import { Category, CategoryDocument } from '../category/schema/category.schema';

@Injectable()
export class ExpenseService {
  constructor(
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  async create(createExpenseDto: CreateExpenseDto): Promise<Expense> {
    const category = await this.categoryModel.findById(createExpenseDto.categoryId);
    if (!category || category.isDeleted) {
      throw new NotFoundException('Category not found or deleted');
    }

    const createdExpense = new this.expenseModel(createExpenseDto);
    return createdExpense.save();
  }

  async findAll(
    paginationDto: PaginationDto,
    month?: string,
    categoryId?: string,
    userId?: string,
    email?: string,
    name?: string,
    startDate?: string,
    endDate?: string,
  ): Promise<{ expenses: Expense[]; total: number }> {
    const { page = 1, limit = 10 } = paginationDto;
    const skip = (page - 1) * limit;

    const query: any = { isDeleted: false };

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
    if (userId) query.userId = userId;

    // User Search by Email or Name
    if (email || name) {
      const userSearch: any = {};
      if (email) userSearch.email = new RegExp(email, 'i');
      if (name) userSearch.name = new RegExp(name, 'i');
      
      const users = await this.categoryModel.db.model('User').find(userSearch).select('_id');
      const userIds = users.map(u => u._id);
      query.userId = { $in: userIds };
    }

    const [expenses, total] = await Promise.all([
      this.expenseModel
        .find(query)
        .populate('categoryId', 'name slug')
        .populate('userId', 'name email')
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.expenseModel.countDocuments(query),
    ]);

    return { expenses, total };
  }

  async findOne(id: string): Promise<Expense> {
    const expense = await this.expenseModel
      .findOne({ _id: id, isDeleted: false })
      .populate('categoryId', 'name slug')
      .populate('userId', 'name email')
      .exec();
    
    if (!expense) {
      throw new NotFoundException('Expense not found');
    }
    return expense;
  }

  async update(id: string, updateExpenseDto: UpdateExpenseDto): Promise<Expense> {
    const updateData: any = { ...updateExpenseDto };

    // Smart ID Resolution for Update
    if (updateExpenseDto.categoryName && !updateExpenseDto.categoryId) {
      const category = await this.categoryModel.findOne({
        name: new RegExp(updateExpenseDto.categoryName, 'i'),
      });
      if (category) updateData.categoryId = category._id;
    }

    if (updateExpenseDto.userEmail && !updateExpenseDto.userId) {
      const user = await this.categoryModel.db
        .model('User')
        .findOne({ email: updateExpenseDto.userEmail });
      if (user) updateData.userId = user._id;
    }

    const updatedExpense = await this.expenseModel
      .findOneAndUpdate({ _id: id, isDeleted: false }, updateData, { new: true })
      .populate('categoryId', 'name slug')
      .populate('userId', 'name email')
      .exec();
    
    if (!updatedExpense) {
      throw new NotFoundException('Expense not found');
    }
    return updatedExpense;
  }

  async remove(id: string): Promise<Expense> {
    const deletedExpense = await this.expenseModel
      .findOneAndUpdate({ _id: id, isDeleted: false }, { isDeleted: true }, { new: true })
      .exec();
    
    if (!deletedExpense) {
      throw new NotFoundException('Expense not found');
    }
    return deletedExpense;
  }

  async bulkCreate(createExpenseDtos: CreateExpenseDto[]): Promise<Expense[]> {
    const finalExpenses = await Promise.all(
      createExpenseDtos.map(async (dto) => {
        const expenseData: any = { ...dto };

        // Resolve Category Name to ID
        if (dto.categoryName && !dto.categoryId) {
          const category = await this.categoryModel.findOne({
            name: new RegExp(dto.categoryName, 'i'),
          });
          if (category) expenseData.categoryId = category._id;
        }

        // Resolve User Email to ID
        if (dto.userEmail && !dto.userId) {
          const user = await this.categoryModel.db
            .model('User')
            .findOne({ email: dto.userEmail });
          if (user) expenseData.userId = user._id;
        }

        return expenseData;
      }),
    );

    return this.expenseModel.insertMany(finalExpenses) as any;
  }
}
