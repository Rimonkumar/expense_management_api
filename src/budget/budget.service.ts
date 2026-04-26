import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Budget, BudgetDocument } from './schema/budget.schema';
import { CreateBudgetDto, UpdateBudgetDto } from './dto/budget.dto';

@Injectable()
export class BudgetService {
  constructor(
    @InjectModel(Budget.name) private budgetModel: Model<BudgetDocument>,
  ) {}

  async create(createBudgetDto: CreateBudgetDto, userId: string): Promise<Budget> {
    try {
      const createdBudget = new this.budgetModel({
        ...createBudgetDto,
        userId,
      });
      return await createdBudget.save();
    } catch (error) {
      if (error.code === 11000) {
        throw new ConflictException('Budget already exists for this month and category');
      }
      throw error;
    }
  }

  async findAll(month: string, userId: string): Promise<Budget[]> {
    return this.budgetModel.find({ month, userId }).populate('categoryId', 'name').exec();
  }

  async update(id: string, updateBudgetDto: UpdateBudgetDto, userId: string): Promise<Budget> {
    const updatedBudget = await this.budgetModel
      .findOneAndUpdate({ _id: id, userId }, updateBudgetDto, { new: true })
      .exec();
    
    if (!updatedBudget) {
      throw new NotFoundException('Budget not found');
    }
    return updatedBudget;
  }

  async remove(id: string, userId: string): Promise<Budget> {
    const deletedBudget = await this.budgetModel
      .findOneAndDelete({ _id: id, userId })
      .exec();
    
    if (!deletedBudget) {
      throw new NotFoundException('Budget not found');
    }
    return deletedBudget;
  }
}
