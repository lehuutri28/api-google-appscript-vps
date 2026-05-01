import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNumber,
  IsString,
  IsIn,
  IsOptional,
  IsArray,
  ValidateNested,
  Min,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';

export const INDUSTRY_CODES = ['I', 'II', 'III', 'IV', 'V'] as const;
export type IndustryCode = (typeof INDUSTRY_CODES)[number];

export const KHOANG_VALUES = ['day', 'week', 'month', 'quarter', 'year'] as const;
export type Khoang = (typeof KHOANG_VALUES)[number];

// =========================================================================
// /v1/tax/calculate
// =========================================================================
export class CalculateTaxDto {
  @ApiProperty({ description: 'Doanh thu chịu thuế (đồng)', example: 1500000000 })
  @IsNumber()
  @Min(0, { message: 'Doanh thu không thể âm' })
  revenue!: number;

  @ApiProperty({ enum: INDUSTRY_CODES, example: 'III', description: 'Nhóm ngành TT 40' })
  @IsIn(INDUSTRY_CODES as unknown as string[])
  industry!: IndustryCode;

  @ApiPropertyOptional({ description: 'Lợi nhuận (cho Cách 2)', example: 300000000 })
  @IsOptional()
  @IsNumber()
  profit?: number;

  @ApiPropertyOptional({ enum: ['doanh_thu', 'loi_nhuan'], description: 'Cách tính (mặc định auto)' })
  @IsOptional()
  @IsIn(['doanh_thu', 'loi_nhuan'])
  method?: 'doanh_thu' | 'loi_nhuan';

  @ApiPropertyOptional({ description: 'license_id để ghi history', example: 'uuid' })
  @IsOptional()
  @IsString()
  licenseId?: string;

  @ApiPropertyOptional({ description: 'Từ ngày (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  tuNgay?: string;

  @ApiPropertyOptional({ description: 'Đến ngày (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  denNgay?: string;
}

// =========================================================================
// /v1/tax/check-threshold
// =========================================================================
export class CheckThresholdDto {
  @ApiProperty({ example: 1500000000 })
  @IsNumber()
  @Min(0, { message: 'Doanh thu không thể âm' })
  revenue!: number;
}

// =========================================================================
// /v1/tax/recommend-method
// =========================================================================
export class RecommendMethodDto {
  @ApiProperty({ example: 5000000000 })
  @IsNumber()
  @Min(0)
  revenue!: number;

  @ApiProperty({ example: 800000000 })
  @IsNumber()
  profit!: number;

  @ApiProperty({ enum: INDUSTRY_CODES, example: 'III' })
  @IsIn(INDUSTRY_CODES as unknown as string[])
  industry!: IndustryCode;
}

// =========================================================================
// /v1/tax/projection
// =========================================================================
export class ProjectionDto {
  @ApiProperty({ enum: KHOANG_VALUES, example: 'day' })
  @IsIn(KHOANG_VALUES as unknown as string[])
  khoang!: Khoang;

  @ApiProperty({ description: 'Doanh thu YTD đã có (đồng)', example: 200000000 })
  @IsNumber()
  @Min(0)
  revYTD!: number;

  @ApiProperty({ description: 'Doanh thu kỳ hiện tại (ngày/tuần/tháng/quý)', example: 2000000 })
  @IsNumber()
  @Min(0)
  revKy!: number;

  @ApiPropertyOptional({ description: 'Số ngày đã qua (cho khoang=day)', example: 121 })
  @IsOptional()
  @IsInt()
  @Min(0)
  ngayDaQua?: number;

  @ApiPropertyOptional({ description: 'Số tuần đã qua (khoang=week)', example: 18 })
  @IsOptional()
  @IsInt()
  @Min(0)
  tuanDaQua?: number;

  @ApiPropertyOptional({ description: 'Số tháng đã qua (khoang=month)', example: 4 })
  @IsOptional()
  @IsInt()
  @Min(0)
  thangDaQua?: number;

  @ApiPropertyOptional({ description: 'Số quý đã qua (khoang=quarter)', example: 1 })
  @IsOptional()
  @IsInt()
  @Min(0)
  quyDaQua?: number;
}

// =========================================================================
// /v1/tax/velocity
// =========================================================================
export class VelocityDto {
  @ApiProperty({ description: 'Doanh thu kỳ hiện tại', example: 14000000 })
  @IsNumber()
  @Min(0)
  curRev!: number;

  @ApiProperty({ description: 'Doanh thu kỳ trước', example: 11000000 })
  @IsNumber()
  @Min(0)
  prevRev!: number;
}

// =========================================================================
// /v1/tax/multi-industry
// =========================================================================
export class MultiIndustryItemDto {
  @ApiProperty({ enum: INDUSTRY_CODES, example: 'III' })
  @IsIn(INDUSTRY_CODES as unknown as string[])
  industry!: IndustryCode;

  @ApiProperty({ example: 1200000000 })
  @IsNumber()
  @Min(0)
  revenue!: number;
}

export class MultiIndustryDto {
  @ApiProperty({ type: [MultiIndustryItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => MultiIndustryItemDto)
  items!: MultiIndustryItemDto[];
}
