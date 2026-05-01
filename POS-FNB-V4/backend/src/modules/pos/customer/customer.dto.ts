import {
  IsString,
  IsOptional,
  IsInt,
  IsPositive,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCustomerDto {
  @ApiProperty({ description: 'Tên khách hàng' })
  @IsString()
  ten!: string;

  @ApiPropertyOptional({ description: 'Số điện thoại' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  ghiChu?: string;
}

export class UpdateCustomerDto extends CreateCustomerDto {}

export class CustomerFilterDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsInt()
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ default: 20 })
  @IsInt()
  @IsOptional()
  limit?: number;
}

export class RedeemPointsDto {
  @ApiProperty({ description: 'Số điểm muốn đổi', minimum: 1 })
  @IsInt()
  @IsPositive()
  points!: number;
}
