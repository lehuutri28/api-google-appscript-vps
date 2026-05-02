import { IsString, IsEmail, IsIn, IsNumber, Min, Length } from 'class-validator';

const VALID_PLAN_CODES = ['trial', '1m', '6m', '1y', 'lifetime'] as const;

export class VerifyPromoDto {
  @IsString()
  @Length(3, 50)
  code!: string;

  @IsEmail({}, { message: 'Email không hợp lệ' })
  email!: string;

  @IsIn(VALID_PLAN_CODES, { message: 'Gói không hợp lệ' })
  plan_code!: string;

  @IsNumber()
  @Min(0)
  base_amount!: number;
}
