import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  IsArray,
  IsUUID,
  IsBoolean,
  IsNumber,
  IsDateString,
  Min,
  ValidateNested,
  IsPositive,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PromotionLoai, PromotionTrangThai } from '../entities/apipos-pos-promotions.entity';
import { GiftType } from '../entities/apipos-pos-promotion-gifts.entity';

export class CreatePromotionDto {
  @ApiProperty({ description: 'Mã KM (duy nhất)', example: 'SUMMER10' })
  @IsString()
  code!: string;

  @ApiProperty({ description: 'Tên khuyến mãi' })
  @IsString()
  tenKm!: string;

  @ApiProperty({ enum: PromotionLoai })
  @IsEnum(PromotionLoai)
  loai!: PromotionLoai;

  @ApiPropertyOptional({ description: 'Ngành áp dụng', default: ['all'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  nganhApDung?: string[];

  @ApiPropertyOptional({ description: 'Giá trị đơn tối thiểu (đồng)', default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  minOrder?: number;

  @ApiPropertyOptional({ description: 'Giảm tối đa (cap), 0 = unlimited', default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  maxDiscount?: number;

  @ApiPropertyOptional({ description: 'Số lượng trigger (buy_x_get_y / gift_by_qty)' })
  @IsInt()
  @IsPositive()
  @IsOptional()
  triggerQty?: number;

  @ApiPropertyOptional({ description: 'Số tiền trigger (gift_by_amount)' })
  @IsInt()
  @IsPositive()
  @IsOptional()
  triggerAmount?: number;

  @ApiPropertyOptional({ description: '% giảm (loại percent)', example: 10 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  valuePct?: number;

  @ApiPropertyOptional({ description: 'Số tiền giảm cố định (loại amount)' })
  @IsInt()
  @IsPositive()
  @IsOptional()
  valueAmount?: number;

  @ApiPropertyOptional({ description: 'Giá combo (loại combo)' })
  @IsInt()
  @IsPositive()
  @IsOptional()
  comboPrice?: number;

  @ApiProperty({ description: 'Ngày bắt đầu' })
  @IsDateString()
  ngayBatDau!: string;

  @ApiProperty({ description: 'Ngày kết thúc' })
  @IsDateString()
  ngayKetThuc!: string;

  @ApiPropertyOptional({ description: 'Số lần tối đa, 0 = unlimited', default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  soLanToiDa?: number;

  @ApiPropertyOptional({ description: 'Chi nhánh áp dụng', default: ['ALL'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  branchIds?: string[];

  @ApiPropertyOptional({ description: 'Kênh bán áp dụng', default: ['pos'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  kenhApDung?: string[];
}

export class UpdatePromotionDto extends CreatePromotionDto {}

export class ComboItemDto {
  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  menuItemId?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @ApiProperty({ minimum: 1 })
  @IsInt()
  @IsPositive()
  qtyRequired!: number;
}

export class GiftDto {
  @ApiProperty({ enum: GiftType })
  @IsEnum(GiftType)
  giftType!: GiftType;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  menuItemId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  physicalName?: string;

  @ApiPropertyOptional({ default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  physicalValue?: number;

  @ApiProperty({ description: 'Tổng số kho quà nhập', minimum: 0 })
  @IsInt()
  @Min(0)
  stockTotal!: number;

  @ApiPropertyOptional({ default: 5 })
  @IsInt()
  @Min(0)
  @IsOptional()
  lowStockAlert?: number;

  @ApiPropertyOptional({ default: 1 })
  @IsInt()
  @IsPositive()
  @IsOptional()
  qtyPerUse?: number;
}

export class PromotionFiltersDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  trangThai?: string;

  @ApiPropertyOptional()
  @IsEnum(PromotionLoai)
  @IsOptional()
  loai?: PromotionLoai;

  @ApiPropertyOptional({ default: 1 })
  @IsInt()
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ default: 20 })
  @IsInt()
  @IsOptional()
  limit?: number;
}

export class PeriodDto {
  @ApiProperty()
  @IsDateString()
  dateFrom!: string;

  @ApiProperty()
  @IsDateString()
  dateTo!: string;
}
