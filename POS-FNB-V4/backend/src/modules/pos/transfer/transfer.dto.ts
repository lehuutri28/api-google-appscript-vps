import {
  IsUUID,
  IsString,
  IsOptional,
  IsNumber,
  IsPositive,
  IsArray,
  ValidateNested,
  MinLength,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TransferItemDto {
  @ApiProperty({ description: 'ID nguyên liệu hoặc BTP' })
  @IsUUID()
  itemId!: string;

  @ApiProperty({ description: '"nguyen_lieu" hoặc "btp"' })
  @IsString()
  itemType!: 'nguyen_lieu' | 'btp';

  @ApiProperty({ description: 'Số lượng chuyển', minimum: 0.001 })
  @IsNumber()
  @IsPositive()
  soLuong!: number;

  @ApiProperty({ description: 'Đơn vị (kg/l/cai/...)' })
  @IsString()
  donVi!: string;
}

export class CreateTransferDto {
  @ApiProperty({ description: 'Chi nhánh xuất kho' })
  @IsUUID()
  fromBranchId!: string;

  @ApiProperty({ description: 'Chi nhánh nhận' })
  @IsUUID()
  toBranchId!: string;

  @ApiProperty({ type: [TransferItemDto], description: 'Danh sách mặt hàng điều chuyển' })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => TransferItemDto)
  items!: TransferItemDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ghiChu?: string;

  @ApiPropertyOptional({ description: 'ID người tạo (staff)' })
  @IsOptional()
  @IsUUID()
  createdBy?: string;
}
