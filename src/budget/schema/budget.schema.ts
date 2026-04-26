import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type BudgetDocument = Budget & Document;

@Schema({ timestamps: true })
export class Budget {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true, index: true })
  userId: string;

  @Prop({ required: true, match: /^\d{4}-\d{2}$/ })
  month: string; // YYYY-MM

  @Prop({ required: true, min: 0 })
  limit: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Category', default: null })
  categoryId: string | null;
}

export const BudgetSchema = SchemaFactory.createForClass(Budget);

// Compound index: Unique budget per user per month per category
BudgetSchema.index({ userId: 1, month: 1, categoryId: 1 }, { unique: true });
