import {
  IsString,
  IsOptional,
  IsBoolean,
  IsInt,
  IsUUID,
  IsEnum,
  IsDateString,
  IsPositive,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { LoaiThuChi } from '../entities/apipos-finance-categories.entity';
import { AssetTrangThai } from '../entities/apipos-finance-assets.entity';

// ─── Query DTOs ─────────────────────────────────────────────────────────────

export class FinanceSummaryQueryDto {
  @ApiPropertyOptional({ description: 'Ngày bắt đầu (YYYY-MM-DD)' })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ description: 'Ngày kết thúc (YYYY-MM-DD)' })
  @IsOptional()
  @IsDateString()
  to?: string;

  @ApiPropertyOptional({ description: 'UUID chi nhánh (null = tất cả)' })
  @IsOptional()
  @IsUUID()
  branch_id?: string;
}

export class WalletTransactionQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  to?: string;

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
  @Max(200)
  limit?: number = 50;
}

export class ThuChiListQueryDto {
  @ApiPropertyOptional({ enum: LoaiThuChi })
  @IsOptional()
  @IsEnum(LoaiThuChi)
  loai?: LoaiThuChi;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  to?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  category_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  wallet_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  branch_id?: string;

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
  @Max(200)
  limit?: number = 50;
}

export class ProfitLossQueryDto {
  @ApiPropertyOptional({
    description: 'Kỳ: this_month | last_month | this_quarter | this_year | YYYY-MM',
    default: 'this_month',
  })
  @IsOptional()
  @IsString()
  period?: string = 'this_month';

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  branch_id?: string;
}

// ─── Command DTOs ────────────────────────────────────────────────────────────

export class CreateThuChiDto {
  @ApiProperty({ description: 'Ngày phiếu (YYYY-MM-DD)' })
  @IsDateString()
  ngay!: string;

  @ApiProperty({ enum: LoaiThuChi })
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

  @ApiPropertyOptional({ description: 'Mô tả phiếu' })
  @IsOptional()
  @IsString()
  mo_ta?: string;

  @ApiPropertyOptional({
    description: 'Override cờ chịu thuế (null = theo category default)',
    nullable: true,
  })
  @IsOptional()
  @IsBoolean()
  chiu_thue_override?: boolean | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  branch_id?: string;
}

export class UpdateThuChiDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  ngay?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @IsPositive()
  so_tien?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mo_ta?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @IsBoolean()
  chiu_thue_override?: boolean | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  wallet_id?: string;
}

export class WalletTransferDto {
  @ApiProperty({ description: 'UUID ví nguồn (xuất tiền)' })
  @IsUUID()
  from_wallet_id!: string;

  @ApiProperty({ description: 'UUID ví đích (nhận tiền)' })
  @IsUUID()
  to_wallet_id!: string;

  @ApiProperty({ description: 'Số tiền chuyển (đồng)' })
  @IsInt()
  @IsPositive()
  so_tien!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mo_ta?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  ngay?: string;
}

export class CreateAssetDto {
  @ApiProperty({ description: 'Tên tài sản, ví dụ: Máy pha cà phê La Marzocco' })
  @IsString()
  ten!: string;

  @ApiProperty({ description: 'Nguyên giá (đồng)' })
  @IsInt()
  @IsPositive()
  nguyen_gia!: number;

  @ApiProperty({ description: 'Ngày mua (YYYY-MM-DD)' })
  @IsDateString()
  ngay_mua!: string;

  @ApiProperty({ description: 'Số năm phân bổ (3/5/7/10 năm theo TT 45/2013)' })
  @IsInt()
  @Min(1)
  @Max(50)
  so_nam_phan_bo!: number;

  @ApiPropertyOptional({ description: 'Giá trị thanh lý sau hết khấu hao (đồng)', default: 0 })
  @IsOptional()
  @IsInt()
  @Min(0)
  gia_tri_thanh_ly?: number = 0;

  @ApiPropertyOptional({ enum: AssetTrangThai, default: AssetTrangThai.DANG_DUNG })
  @IsOptional()
  @IsEnum(AssetTrangThai)
  trang_thai?: AssetTrangThai;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  branch_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ghi_chu?: string;
}
