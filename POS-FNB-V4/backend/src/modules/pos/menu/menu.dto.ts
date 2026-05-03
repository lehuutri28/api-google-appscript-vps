import {
  IsString,
  IsOptional,
  IsInt,
  IsUUID,
  IsBoolean,
  IsArray,
  IsPositive,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMenuItemDto {
  @ApiPropertyOptional({ description: 'ID danh mục' })
  @IsUUID()
  @IsOptional()
  categoryId?: string;

  // Hỗ trợ cả ten (vi) và name (en) — Apps Script Wizard cũ gửi name
  @ApiProperty({ description: 'Tên món', example: 'Trà Sữa Matcha' })
  @IsString()
  @IsOptional()
  ten?: string;

  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  mota?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsString()
  @IsOptional()
  unit?: string;

  // Hỗ trợ cả giaBan (vi) và price (en)
  @ApiProperty({ description: 'Giá bán (đồng)', minimum: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  giaBan?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  price?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  sortOrder?: number;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional({ default: true })
  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;
}

export class UpdateMenuItemDto extends CreateMenuItemDto {}

export class OptionChoiceDto {
  @ApiProperty()
  @IsString()
  label!: string;

  @ApiPropertyOptional({ default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  extraPrice?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  extraCost?: number;

  @ApiPropertyOptional({ description: 'BTP ID để check + trừ tồn topping' })
  @IsUUID()
  @IsOptional()
  stockItemId?: string;

  @ApiPropertyOptional({ default: false })
  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;

  @ApiPropertyOptional({ default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  sortOrder?: number;
}

export class OptionDto {
  @ApiProperty({ description: 'Mã nhóm option (duong/da/topping/size)' })
  @IsString()
  groupCode!: string;

  @ApiProperty()
  @IsString()
  groupName!: string;

  @ApiProperty({ enum: ['single', 'multiple', 'text'] })
  @IsString()
  groupType!: string;

  @ApiPropertyOptional({ default: false })
  @IsBoolean()
  @IsOptional()
  required?: boolean;

  @ApiPropertyOptional({ default: 0 })
  @IsInt()
  @Min(0)
  @IsOptional()
  sortOrder?: number;

  @ApiPropertyOptional({ type: [OptionChoiceDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OptionChoiceDto)
  @IsOptional()
  choices?: OptionChoiceDto[];
}

export class RecipeEntryDto {
  @ApiProperty({ description: 'ID nguyên liệu hoặc BTP' })
  @IsUUID()
  itemId!: string;

  @ApiProperty({ description: '"nguyen_lieu" hoặc "btp"' })
  @IsString()
  itemType!: string;

  @ApiProperty({ description: 'Số lượng dùng cho 1 khẩu phần', minimum: 0 })
  @IsPositive()
  soLuong!: number;

  @ApiPropertyOptional({ description: 'Đơn vị (kg, ml, cai...)' })
  @IsString()
  @IsOptional()
  donVi?: string;
}

export class MenuFilterDto {
  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  isAvailable?: boolean;
}
