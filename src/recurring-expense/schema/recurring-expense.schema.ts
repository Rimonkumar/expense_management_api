import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type RecurringExpenseDocument = RecurringExpense & Document;

@Schema({ timestamps: true })
export class RecurringExpense {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  userId: string;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ required: true, min: 0 })
  amount: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Category', required: true })
  categoryId: string;

  @Prop({ required: true, enum: ['daily', 'weekly', 'monthly'] })
  cadence: string;

  @Prop({ required: true })
  startDate: Date;

  @Prop()
  endDate?: Date;

  @Prop({ required: true, index: true })
  nextRunDate: Date;

  @Prop({ default: true })
  isActive: boolean;
}

export const RecurringExpenseSchema = SchemaFactory.createForClass(RecurringExpense);
