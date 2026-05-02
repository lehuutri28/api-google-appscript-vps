import {
  IsString,
  IsIn,
  IsOptional,
  IsInt,
  Min,
  IsBoolean,
  IsDateString,
  IsNumber,
  Length,
} from 'class-validator';
import { GrantType } from '../entities/apipos-promo-codes.entity';

const VALID_GRANT_TYPES: GrantType[] = [
  'free_1m',
  'free_6m',
  'free_1y',
  'free_lifetime',
  'percent',
  'amount',
];

export class CreatePromoDto {
  @IsString()
  @Length(3, 50)
  code!: string;

  @IsIn(VALID_GRANT_TYPES)
  grant_type!: GrantType;

  /**
   * Bắt buộc khi grant_type='percent' hoặc 'amount'.
   * Null/undefined OK cho free_*.
   */
  @IsOptional()
  @IsNumber()
  @Min(0)
  grant_value?: number | null;

  /** NULL = unlimited */
  @IsOptional()
  @IsInt()
  @Min(1)
  max_uses?: number | null;

  /** Default 1 nếu không truyền */
  @IsOptional()
  @IsInt()
  @Min(1)
  per_email_limit?: number;

  @IsOptional()
  @IsDateString()
  valid_from?: string;

  @IsOptional()
  @IsDateString()
  valid_until?: string | null;

  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  created_by?: string;
}
