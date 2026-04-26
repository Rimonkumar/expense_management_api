import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsMongoId,
  IsDateString,
  IsOptional,
  Min,
  IsEnum,
  IsArray,
} from 'class-validator';

export class CreateExpenseDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  amount: number;

  @IsMongoId()
  @IsOptional()
  categoryId?: string;

  @IsDateString()
  @IsNotEmpty()
  date: string;

  @IsString()
  @IsOptional()
  note?: string;

  @IsString()
  @IsOptional()
  userId?: string;

  @IsString()
  @IsOptional()
  categoryName?: string;

  @IsString()
  @IsOptional()
  userEmail?: string;

  @IsString()
  @IsOptional()
  @IsEnum(['cash', 'bkash', 'card', 'other'])
  paymentMethod?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsOptional()
  receipt?: {
    fileId: string;
    url: string;
    mime: string;
    size: number;
  };
}
