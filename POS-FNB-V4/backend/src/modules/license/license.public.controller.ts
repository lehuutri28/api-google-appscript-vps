import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { LicenseService } from './license.service';

interface ActivateLicenseDto {
  license_key?: string;
  licenseKey?: string;
  sheet_id?: string;
  sheetId?: string;
}

/**
 * Public endpoint cho Apps Script Wizard kích hoạt license.
 * KHÔNG cần JWT — Apps Script gọi trực tiếp với license_key.
 *
 * Flow:
 * 1. Khách nhận license_key (từ form đăng ký auto-cấp hoặc Letri cấp tay)
 * 2. Khách mở Sheet template → menu Wecha POS → Khởi tạo
 * 3. Wizard prompt nhập license_key
 * 4. Apps Script POST /v1/license/activate {license_key, sheet_id}
 * 5. Backend validate + bind sheet → return {plan, expiry_date}
 */
@ApiTags('Public — License Activate')
@Controller('license')
export class LicensePublicController {
  constructor(private readonly licenseService: LicenseService) {}

  @Post('activate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Kích hoạt license + bind sheet (Apps Script Wizard gọi)' })
  async activate(@Body() dto: ActivateLicenseDto) {
    // Hỗ trợ cả 2 format key tên (snake_case từ Apps Script + camelCase chuẩn)
    const licenseKey = (dto.license_key ?? dto.licenseKey ?? '').trim();
    const sheetId = (dto.sheet_id ?? dto.sheetId ?? '').trim();

    if (!licenseKey || licenseKey.length < 10) {
      throw new BadRequestException('License key không hợp lệ (quá ngắn).');
    }
    if (!sheetId || sheetId.length < 20) {
      throw new BadRequestException('Sheet ID không hợp lệ.');
    }

    const result = await this.licenseService.activate(licenseKey, sheetId);
    return result;
  }
}
