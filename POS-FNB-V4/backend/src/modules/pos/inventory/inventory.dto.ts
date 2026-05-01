import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsUUID,
  IsPositive,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NguyenLieuDonVi } from '../entities/apipos-inv-nguyen-lieu.entity';
import { XuatKhoLyDo } from '../entities/apipos-inv-xuat-kho.entity';

export class ImportNguyenLieuDto {
  @ApiProperty({ description: 'ID nguyên liệu' })
  @IsUUID()
  nguyenLieuId!: string;

  @ApiProperty({ description: 'Số lượng nhập', minimum: 0.001 })
  @IsNumber()
  @IsPositive()
  soLuong!: number;

  @ApiProperty({ description: 'Đơn giá nhập (đồng/đơn vị)', minimum: 0 })
  @IsNumber()
  @Min(0)
  donGia!: number;

  @ApiPropertyOptional({ description: 'Tên nhà cung cấp' })
  @IsString()
  @IsOptional()
  nhaCungCap?: string;

  @ApiPropertyOptional({ description: 'ID chi nhánh' })
  @IsUUID()
  @IsOptional()
  branchId?: string;

  @ApiPropertyOptional({ description: 'ID ví thanh toán (ghi phiếu CHI tự động)' })
  @IsUUID()
  @IsOptional()
  walletId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  ghiChu?: string;
}

export class ExportNguyenLieuDto {
  @ApiProperty({ description: 'ID nguyên liệu hoặc BTP' })
  @IsUUID()
  itemId!: string;

  @ApiProperty({ description: '"nguyen_lieu" hoặc "btp"' })
  @IsString()
  itemType!: 'nguyen_lieu' | 'btp';

  @ApiProperty({ description: 'Số lượng xuất', minimum: 0.001 })
  @IsNumber()
  @IsPositive()
  soLuong!: number;

  @ApiPropertyOptional({ enum: XuatKhoLyDo, default: XuatKhoLyDo.HAO_HUT })
  @IsEnum(XuatKhoLyDo)
  @IsOptional()
  lyDo?: XuatKhoLyDo;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  branchId?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  ghiChu?: string;
}

export class ProduceBtpDto {
  @ApiProperty({ description: 'Số lượng sản xuất', minimum: 0.001 })
  @IsNumber()
  @IsPositive()
  soLuong!: number;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  branchId?: string;
}
