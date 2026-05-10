import {
  Controller,
  Post,
  Param,
  Body,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { StaffService } from './staff.service';
import { HmacGuard } from '../../../common/guards/hmac.guard';

class ResetPasswordDto {
  @ApiProperty({ example: '••••••', minLength: 6, maxLength: 128 })
  @IsString()
  @MinLength(6, { message: 'Mật khẩu mới phải tối thiểu 6 ký tự' })
  @MaxLength(128)
  new_password!: string;
}

/**
 * StaffController — POST /v1/admin/staff/:id/reset-password
 * Wave M-1: chỉ reset password.
 * Route prefix `admin/staff` để consistency với NhanVienUI.js.
 * HmacGuard bắt buộc (security-sensitive endpoint).
 */
@ApiTags('Admin — Staff (POS quán)')
@Controller('admin/staff')
@UseGuards(HmacGuard)
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Post(':id/reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Reset mật khẩu nhân viên POS quán',
    description: 'Quản lý reset mật khẩu cho nhân viên. Hash bcrypt server-side cost 12.',
  })
  resetPassword(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ResetPasswordDto,
  ) {
    return this.staffService.resetPassword(id, dto.new_password);
  }
}
