import { IsString, IsOptional, MaxLength } from 'class-validator';

/**
 * Body cho POST /v1/admin/branches.
 * Apps Script Wizard gửi thông tin chi nhánh đầu tiên của quán.
 */
export class CreateBranchDto {
  @IsString()
  @MaxLength(255)
  ten_cn!: string;

  @IsOptional()
  @IsString()
  dia_chi?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  sdt?: string;
}
