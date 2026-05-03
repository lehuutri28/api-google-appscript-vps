import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiHeader } from '@nestjs/swagger';
import { IsOptional, IsString, IsBoolean, MaxLength } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { LicenseKeyGuard } from '../../common/guards/license-key.guard';
import { CurrentCustomer } from '../../common/decorators/current-customer.decorator';
import { BranchesService } from './branches.service';
import { CreateBranchDto } from './dto/create-branch.dto';

/** DTO cho Module 12 — Cài đặt chi nhánh */
class UpsertBranchSettingsDto {
  @ApiPropertyOptional({ description: 'Header trên bill (tên + địa chỉ)' })
  @IsOptional() @IsString() @MaxLength(500)
  receiptHeader?: string;

  @ApiPropertyOptional({ description: 'Footer bill (cảm ơn, lưu ý)' })
  @IsOptional() @IsString() @MaxLength(500)
  receiptFooter?: string;

  @ApiPropertyOptional({ description: 'Loại máy in: 80mm | 58mm | a4', default: '80mm' })
  @IsOptional() @IsString()
  printerType?: string;

  @ApiPropertyOptional({ description: 'Bật VAT trên bill' })
  @IsOptional() @IsBoolean()
  taxEnabled?: boolean;

  @ApiPropertyOptional({ description: 'Bật tích điểm' })
  @IsOptional() @IsBoolean()
  pointEnabled?: boolean;
}

/**
 * Branches controller — Wizard tạo/xem chi nhánh quán.
 * Xác thực qua header X-License-Key.
 *
 * Path: /v1/admin/branches (globalPrefix v1 set ở main.ts)
 */
@ApiTags('Admin — Branches')
@ApiHeader({ name: 'X-License-Key', required: true })
@UseGuards(LicenseKeyGuard)
@Controller('admin/branches')
export class BranchesController {
  constructor(private readonly branchesService: BranchesService) {}

  /**
   * POST /v1/admin/branches
   * Body: { ten_cn, dia_chi?, sdt? }
   * Branch đầu tiên của customer tự động is_main=true.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @CurrentCustomer() customerId: string,
    @Body() dto: CreateBranchDto,
  ) {
    return this.branchesService.create(customerId, dto);
  }

  /**
   * GET /v1/admin/branches
   * List các chi nhánh của customer (active only).
   */
  @Get()
  async list(@CurrentCustomer() customerId: string) {
    return this.branchesService.listByCustomer(customerId);
  }

  // ── Module 12: Cài đặt chi nhánh ─────────────────────────────────────────

  /**
   * GET /v1/admin/branches/:id/settings
   * Lấy cài đặt receipt, printer, tax, point của chi nhánh.
   * Verify branch.customerId === license.customerId.
   */
  @Get(':id/settings')
  @ApiOperation({ summary: 'Lấy cài đặt chi nhánh (receipt, printer, tax, point)' })
  async getSettings(
    @CurrentCustomer() customerId: string,
    @Param('id', ParseUUIDPipe) branchId: string,
  ) {
    await this.branchesService.assertBranchOwner(customerId, branchId);
    return this.branchesService.getBranchSettings(branchId);
  }

  /**
   * PATCH /v1/admin/branches/:id/settings
   * Upsert cài đặt chi nhánh.
   */
  @Patch(':id/settings')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cập nhật cài đặt chi nhánh' })
  async upsertSettings(
    @CurrentCustomer() customerId: string,
    @Param('id', ParseUUIDPipe) branchId: string,
    @Body() dto: UpsertBranchSettingsDto,
  ) {
    await this.branchesService.assertBranchOwner(customerId, branchId);
    return this.branchesService.upsertBranchSettings(branchId, dto);
  }
}
