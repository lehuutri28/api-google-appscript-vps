import {
  IsEmail,
  IsString,
  IsIn,
  IsOptional,
  Length,
  Matches,
} from 'class-validator';

const VALID_PLAN_CODES = ['trial', '1m', '6m', '1y', 'lifetime'] as const;

export class CreateOrderDto {
  @IsEmail({}, { message: 'Email không hợp lệ' })
  email!: string;

  @IsString()
  @Matches(/^[0-9+\s()-]{7,20}$/, { message: 'Số điện thoại không hợp lệ' })
  phone!: string;

  @IsString()
  @Length(2, 255, { message: 'Tên quán phải từ 2-255 ký tự' })
  shop_name!: string;

  @IsOptional()
  @IsString()
  @Length(2, 255)
  owner_name?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[0-9+\s()-]{7,20}$/, { message: 'Số Zalo không hợp lệ' })
  zalo_phone?: string;

  @IsOptional()
  @IsString()
  @Length(1, 50)
  industry?: string;

  @IsIn(VALID_PLAN_CODES, { message: 'Gói đăng ký không hợp lệ. Hợp lệ: trial, 1m, 6m, 1y, lifetime' })
  plan_code!: string;
}
