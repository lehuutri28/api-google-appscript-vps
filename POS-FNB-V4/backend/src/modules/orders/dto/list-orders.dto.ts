import { IsOptional, IsString, IsIn, IsEmail, IsDateString, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class ListOrdersDto {
  @IsOptional()
  @IsIn(['pending', 'paid', 'expired', 'cancelled'])
  status?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  /** Lọc paid_at >= paid_from */
  @IsOptional()
  @IsDateString()
  paid_from?: string;

  /** Lọc paid_at <= paid_to */
  @IsOptional()
  @IsDateString()
  paid_to?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}
