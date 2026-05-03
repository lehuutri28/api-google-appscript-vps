import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  IsNumber,
  IsDateString,
  IsArray,
  Min,
  MaxLength,
  IsPositive,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PromotionLoai } from '../../pos/entities/apipos-pos-promotions.entity';

/**
 * DTO tạo khuyến mãi từ Apps Script — chủ quán tự tạo KM cho quán mình.
 * Đơn giản hơn CreatePromotionDto của admin:
 * - code được auto-gen nếu không truyền
 * - customerId gắn vào KM để phân quyền
 */
export class CustomerCreatePromotionDto {
  @ApiPropertyOptional({
    description: 'Mã KM (tự gen nếu bỏ trống)',
    example: 'SUMMER10',
  })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  code?: string;

  @ApiProperty({ description: 'Tên khuyến mãi', example: 'Giảm 10% cuối tuần' })
  @IsString()
  @MaxLength(200)
  ten_km!: string;

  @ApiProperty({ enum: PromotionLoai, example: PromotionLoai.PERCENT })
  @IsEnum(PromotionLoai)
  loai!: PromotionLoai;

  @ApiPropertyOptional({ description: '% giảm (loại percent)', example: 10 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  gia_tri?: number;

  @ApiPropertyOptional({ description: 'Số tiền giảm cố định (loại amount)', example: 20000 })
  @IsOptional()
  @IsInt()
  @Min(0)
  value_amount?: number;

  @ApiPropertyOptional({ description: 'Giá trị đơn tối thiểu (đồng)', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  min_order?: number;

  @ApiPropertyOptional({ description: 'Giảm tối đa (cap), 0 = unlimited', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  max_discount?: number;

  @ApiPropertyOptional({ description: 'Ngày bắt đầu (ISO)', example: '2026-05-01T00:00:00Z' })
  @IsOptional()
  @IsDateString()
  ngay_bat_dau?: string;

  @ApiPropertyOptional({ description: 'Ngày kết thúc (ISO)', example: '2026-05-31T23:59:59Z' })
  @IsOptional()
  @IsDateString()
  ngay_ket_thuc?: string;

  @ApiPropertyOptional({ description: 'Số lần tối đa được dùng, 0 = unlimited', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  so_lan_toi_da?: number;

  @ApiPropertyOptional({
    description: 'Kênh áp dụng',
    type: [String],
    default: ['pos'],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  kenh_ap_dung?: string[];
}

export class CustomerUpdatePromotionDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  ten_km?: string;

  @ApiPropertyOptional({ description: '% giảm (loại percent)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  gia_tri?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  value_amount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  min_order?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  max_discount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  ngay_bat_dau?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  ngay_ket_thuc?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  so_lan_toi_da?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  kenh_ap_dung?: string[];
}
