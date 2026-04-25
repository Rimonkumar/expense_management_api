import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Category } from '../../category/schema/category.schema';

export type ExpenseDocument = Expense & Document;

@Schema({ timestamps: true })
export class Expense {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, type: Number })
  amount: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Category', required: true, index: true })
  categoryId: Category;

  @Prop({ required: true, type: Date, index: true })
  date: Date;

  @Prop({ trim: true })
  note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  userId: string;

  @Prop({ default: false })
  isDeleted: boolean;
}

export const ExpenseSchema = SchemaFactory.createForClass(Expense);
