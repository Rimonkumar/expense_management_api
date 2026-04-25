import { IsOptional, IsString, IsMongoId } from 'class-validator';
import { PaginationDto } from '../../common/dto/pagination.dto';

export class QueryExpenseDto extends PaginationDto {
  @IsString()
  @IsOptional()
  month?: string;

  @IsMongoId()
  @IsOptional()
  categoryId?: string;

  @IsString()
  @IsOptional()
  userId?: string;

  @IsString()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  startDate?: string;

  @IsString()
  @IsOptional()
  endDate?: string;
}
