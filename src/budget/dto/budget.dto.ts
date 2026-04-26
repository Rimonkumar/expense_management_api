import { IsNotEmpty, IsString, IsNumber, IsOptional, IsMongoId, Matches, Min } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';

export class CreateBudgetDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d{4}-\d{2}$/, { message: 'Month must be in YYYY-MM format' })
  month: string;

  @IsNumber()
  @IsNotEmpty()
  @Min(0)
  limit: number;

  @IsMongoId()
  @IsOptional()
  categoryId?: string;
}

export class UpdateBudgetDto extends PartialType(CreateBudgetDto) {}
