import { IsString, MaxLength } from 'class-validator';

/**
 * Body cho PATCH /v1/customers/me/industry.
 * industry_code = mã nhóm ngành TT 40/2021 (I / II / III / IV / V).
 */
export class UpdateIndustryDto {
  @IsString()
  @MaxLength(20)
  industry_code!: string;
}
