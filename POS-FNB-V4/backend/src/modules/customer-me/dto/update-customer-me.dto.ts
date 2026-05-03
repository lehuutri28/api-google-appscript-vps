import { IsOptional, IsString, MaxLength } from 'class-validator';

/**
 * Body cho PATCH /v1/customers/me.
 * Apps Script Wizard gửi tên field tiếng Việt — map trong service sang entity.
 */
export class UpdateCustomerMeDto {
  /** Tên quán / thương hiệu → entity.businessName */
  @IsOptional()
  @IsString()
  @MaxLength(200)
  ten_quan?: string;

  /** SĐT liên hệ → entity.phone */
  @IsOptional()
  @IsString()
  @MaxLength(20)
  sdt?: string;

  /** SĐT Zalo → entity.zaloPhone */
  @IsOptional()
  @IsString()
  @MaxLength(20)
  zalo?: string;

  /** Địa chỉ → entity.address */
  @IsOptional()
  @IsString()
  dia_chi?: string;
}
