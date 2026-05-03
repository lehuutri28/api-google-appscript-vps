import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiSecurity } from '@nestjs/swagger';
import { Request } from 'express';
import { InventoryService } from './inventory.service';
import {
  ImportNguyenLieuDto,
  ExportNguyenLieuDto,
  ProduceBtpDto,
  CreateNguyenLieuDto,
  CreateBtpDto,
} from './inventory.dto';
import { LicenseKeyGuard } from '../../../common/guards/license-key.guard';

@ApiTags('POS - Kho nguyên liệu')
@Controller('pos/inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  // ─── Public list (authenticated bằng LicenseKey) ─────────────────────────

  /**
   * GET /v1/pos/inventory — list NVL + BTP gộp (dùng cho Apps Script)
   * Áp LicenseKeyGuard để Apps Script có thể gọi trực tiếp.
   */
  @UseGuards(LicenseKeyGuard)
  @ApiSecurity('license-key')
  @Get()
  @ApiOperation({ summary: 'List toàn bộ NVL + BTP (cho Apps Script)' })
  @ApiQuery({ name: 'branchId', required: false })
  listAll(@Query('branchId') branchId?: string) {
    return this.inventoryService.listAll(branchId);
  }

  @Get('nguyen-lieu')
  @ApiOperation({ summary: 'Danh sách nguyên liệu (RBAC: manager/admin only)' })
  @ApiQuery({ name: 'branchId', required: false })
  listNguyenLieu(@Query('branchId') branchId?: string) {
    return this.inventoryService.listNguyenLieu(branchId);
  }

  /**
   * POST /v1/pos/inventory/items — tạo NVL mới từ Apps Script Wizard
   * Dùng LicenseKeyGuard thay vì AdminJwtGuard.
   */
  @UseGuards(LicenseKeyGuard)
  @ApiSecurity('license-key')
  @Post('items')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo nguyên liệu mới (Apps Script via LicenseKey)' })
  createNguyenLieu(@Body() dto: CreateNguyenLieuDto) {
    return this.inventoryService.createNguyenLieu(dto);
  }

  /**
   * POST /v1/pos/inventory/btp — tạo BTP mới từ Apps Script Wizard
   */
  @UseGuards(LicenseKeyGuard)
  @ApiSecurity('license-key')
  @Post('btp-items')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo bán thành phẩm mới (Apps Script via LicenseKey)' })
  createBtp(@Body() dto: CreateBtpDto) {
    return this.inventoryService.createBtp(dto);
  }

  /**
   * POST /v1/pos/inventory/import — nhập kho NL (LicenseKey)
   */
  @UseGuards(LicenseKeyGuard)
  @ApiSecurity('license-key')
  @Post('import')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Nhập kho NL — tạo phiếu NK + tăng tồn + ghi phiếu CHI finance' })
  importNguyenLieu(@Body() dto: ImportNguyenLieuDto) {
    return this.inventoryService.importNguyenLieu(dto);
  }

  /**
   * POST /v1/pos/inventory/export — xuất kho thủ công (LicenseKey)
   */
  @UseGuards(LicenseKeyGuard)
  @ApiSecurity('license-key')
  @Post('export')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Xuất kho thủ công NL/BTP (hao hụt, hỏng, kiểm kho)' })
  exportNguyenLieu(@Body() dto: ExportNguyenLieuDto) {
    return this.inventoryService.exportNguyenLieu(dto);
  }

  @Get('btp')
  @ApiOperation({ summary: 'Danh sách bán thành phẩm (staff POS có thể xem)' })
  @ApiQuery({ name: 'branchId', required: false })
  listBTP(@Query('branchId') branchId?: string) {
    return this.inventoryService.listBTP(branchId);
  }

  @Post('btp/:id/produce')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sản xuất BTP từ NL theo công thức' })
  produceBTP(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ProduceBtpDto,
  ) {
    return this.inventoryService.produceBTP(id, dto);
  }

  /**
   * GET /v1/pos/inventory/alerts/low-stock — cảnh báo tồn thấp (LicenseKey)
   */
  @UseGuards(LicenseKeyGuard)
  @ApiSecurity('license-key')
  @Get('alerts/low-stock')
  @ApiOperation({ summary: 'Cảnh báo tồn kho thấp (NL + BTP) — alias cho Apps Script' })
  @ApiQuery({ name: 'branchId', required: false })
  getLowStockAlertsAlias(@Query('branchId') branchId?: string) {
    return this.inventoryService.getLowStockAlerts(branchId);
  }

  @Get('alerts')
  @ApiOperation({ summary: 'Cảnh báo tồn kho thấp (NL + BTP)' })
  @ApiQuery({ name: 'branchId', required: false })
  getLowStockAlerts(@Query('branchId') branchId?: string) {
    return this.inventoryService.getLowStockAlerts(branchId);
  }

  @Get('log/:itemId')
  @ApiOperation({ summary: 'Lịch sử thay đổi tồn kho theo item' })
  @ApiQuery({ name: 'days', required: false, example: 30 })
  getStockLog(
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Query('days') days = 30,
  ) {
    return this.inventoryService.getStockLog(itemId, +days);
  }
}
