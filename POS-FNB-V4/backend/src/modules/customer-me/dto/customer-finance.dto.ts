import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  IsPositive,
  IsUUID,
  IsDateString,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { LoaiThuChi } from '../../finance/entities/apipos-finance-categories.entity';

/**
 * DTO tạo phiếu thu/chi nhanh từ Apps Script POS Wizard.
 * Đơn giản hơn CreateThuChiDto của admin — không cần admin JWT.
 */
export class CustomerCreateThuChiDto {
  @ApiProperty({ enum: LoaiThuChi, description: '"THU" hoặc "CHI"' })
  @IsEnum(LoaiThuChi)
  loai!: LoaiThuChi;

  @ApiProperty({ description: 'UUID danh mục thu/chi' })
  @IsUUID()
  category_id!: string;

  @ApiProperty({ description: 'UUID ví nhận/xuất tiền' })
  @IsUUID()
  wallet_id!: string;

  @ApiProperty({ description: 'Số tiền (đồng, luôn dương)' })
  @IsInt()
  @IsPositive()
  so_tien!: number;

  @ApiPropertyOptional({ description: 'Ngày phiếu (YYYY-MM-DD), mặc định hôm nay' })
  @IsOptional()
  @IsDateString()
  ngay?: string;

  @ApiPropertyOptional({ description: 'Mô tả phiếu' })
  @IsOptional()
  @IsString()
  mo_ta?: string;

  @ApiPropertyOptional({ description: 'UUID chi nhánh' })
  @IsOptional()
  @IsUUID()
  branch_id?: string;
}

/**
 * DTO lọc danh sách thu chi
 */
export class CustomerThuChiQueryDto {
  @ApiPropertyOptional({ enum: LoaiThuChi })
  @IsOptional()
  @IsEnum(LoaiThuChi)
  loai?: LoaiThuChi;

  @ApiPropertyOptional({ description: 'Từ ngày (YYYY-MM-DD)' })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ description: 'Đến ngày (YYYY-MM-DD)' })
  @IsOptional()
  @IsDateString()
  to?: string;

  @ApiPropertyOptional({ description: 'UUID ví' })
  @IsOptional()
  @IsUUID()
  wallet_id?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  page?: number = 1;

  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  limit?: number = 50;
}
