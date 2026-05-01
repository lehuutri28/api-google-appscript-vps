import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsUUID,
  IsEnum,
  IsInt,
  IsOptional,
  IsBoolean,
  IsDateString,
  Min,
  MaxLength,
} from 'class-validator';
import { LicensePlan } from '../entities/apipos-lic-keys.entity';

export class CreateLicenseDto {
  @ApiProperty({ description: 'License key (sinh random hoặc theo pattern)' })
  @IsString()
  @MaxLength(100)
  licenseKey!: string;

  @ApiProperty({ description: 'UUID của customer trong apipos_customers' })
  @IsUUID()
  customerId!: string;

  @ApiProperty({ enum: LicensePlan, default: LicensePlan.TRIAL })
  @IsEnum(LicensePlan)
  plan!: LicensePlan;

  @ApiPropertyOptional({ description: 'Max API calls/ngày (0 = unlimited)', default: 1000 })
  @IsInt()
  @Min(0)
  @IsOptional()
  maxDailyCalls?: number;

  @ApiPropertyOptional({ description: 'Ngày hết hạn (ISO 8601) — null cho enterprise' })
  @IsDateString()
  @IsOptional()
  expireDate?: string;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  active?: boolean;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(500)
  @IsOptional()
  notes?: string;
}
