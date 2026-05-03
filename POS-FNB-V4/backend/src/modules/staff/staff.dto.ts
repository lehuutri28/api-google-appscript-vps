import {
  IsString,
  IsEnum,
  IsOptional,
  IsBoolean,
  IsUUID,
  MinLength,
  MaxLength,
  IsEmail,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { StaffRole } from './staff.entity';

export class CreateStaffDto {
  @ApiProperty({ example: 'nguyen_van_a', description: 'Tên đăng nhập (unique trong customer)' })
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  @Matches(/^[a-z0-9_]+$/, { message: 'username chỉ chứa a-z, 0-9, dấu _' })
  username!: string;

  @ApiProperty({ example: 'Abc12345!', description: 'Mật khẩu >= 8 ký tự' })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  // Hỗ trợ cả fullName (camel) và full_name (snake — Apps Script)
  @ApiProperty({ example: 'Nguyễn Văn A' })
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  @IsOptional()
  fullName?: string;

  @IsString()
  @IsOptional()
  full_name?: string;

  @ApiProperty({ enum: StaffRole, example: StaffRole.CASHIER })
  @IsEnum(StaffRole)
  @IsOptional()
  roleCode?: StaffRole;

  @IsEnum(StaffRole)
  @IsOptional()
  role_code?: StaffRole;

  @ApiPropertyOptional({ description: 'ID chi nhánh (null = không gắn chi nhánh)' })
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @IsOptional()
  @IsUUID()
  branch_id?: string;

  @ApiPropertyOptional({ example: '0901234567' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional({ example: 'nhanvien@quancafe.vn' })
  @IsOptional()
  @IsEmail()
  email?: string;
}

export class UpdateStaffDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  fullName?: string;

  @ApiPropertyOptional({ enum: StaffRole })
  @IsOptional()
  @IsEnum(StaffRole)
  roleCode?: StaffRole;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  branchId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ description: 'Bật/tắt tài khoản' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  /** Đổi mật khẩu khi cập nhật (optional) */
  @ApiPropertyOptional({ description: 'Mật khẩu mới (để trống = không đổi)' })
  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  newPassword?: string;
}
