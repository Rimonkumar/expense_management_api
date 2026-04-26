import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Category } from '../../category/schema/category.schema';

export type ExpenseDocument = Expense & Document;

@Schema({ timestamps: true })
export class Expense {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, type: Number, min: 0 })
  amount: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Category', required: true, index: true })
  categoryId: string;

  @Prop({ required: true, type: Date, index: -1 })
  date: Date;

  @Prop({ trim: true })
  note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  userId: string;

  @Prop({ 
    type: String, 
    enum: ['cash', 'bkash', 'card', 'other'], 
    default: 'cash' 
  })
  paymentMethod: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({
    type: {
      fileId: String,
      url: String,
      mime: String,
      size: Number,
    },
    _id: false,
  })
  receipt?: {
    fileId: string;
    url: string;
    mime: string;
    size: number;
  };

  @Prop({ default: false })
  isDeleted: boolean;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'RecurringExpense', default: null })
  recurringId?: string;

  @Prop({ unique: true, sparse: true })
  idempotencyKey?: string;
}

export const ExpenseSchema = SchemaFactory.createForClass(Expense);

// Compound index for performance
ExpenseSchema.index({ userId: 1, date: -1 });
