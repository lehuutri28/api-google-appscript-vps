import { IsOptional, IsString, IsInt, Min, Max, IsUUID, IsDateString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class ErpCustomerQueryDto {
  @ApiPropertyOptional({ description: 'active | inactive | all', default: 'all' })
  @IsOptional()
  @IsString()
  status?: string;

  @ApiPropertyOptional({ description: 'ISO timestamp — khách đăng ký từ mốc này' })
  @IsOptional()
  @IsDateString()
  since?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limit?: number = 50;
}

export class ErpTaxStatsQueryDto {
  @ApiPropertyOptional({ enum: ['monthly', 'quarterly'], default: 'monthly' })
  @IsOptional()
  @IsString()
  aggregate?: 'monthly' | 'quarterly';

  @ApiPropertyOptional({ description: 'Năm (4 chữ số)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2020)
  @Max(2099)
  year?: number;
}

export class ErpOrdersAggregateQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  branch_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  to?: string;
}

export class ErpInactiveCustomersQueryDto {
  @ApiPropertyOptional({ description: 'Số ngày không quay lại', default: 30 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  days?: number = 30;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limit?: number = 50;
}

export class ErpHeavyUsersQueryDto {
  @ApiPropertyOptional({ description: 'Top N KH chi cao nhất', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;
}

export class ErpExpenseTrendQueryDto {
  @ApiPropertyOptional({ description: 'Kỳ: this_year | last_year | YYYY', default: 'this_year' })
  @IsOptional()
  @IsString()
  period?: string;
}
