import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsMongoId,
  IsDateString,
  IsOptional,
  Min,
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
}
