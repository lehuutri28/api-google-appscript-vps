import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  ParseIntPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { InventoryService } from './inventory.service';
import { ImportNguyenLieuDto, ExportNguyenLieuDto, ProduceBtpDto } from './inventory.dto';

@ApiTags('POS - Kho nguyên liệu')
@Controller('v1/pos/inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get('nguyen-lieu')
  @ApiOperation({ summary: 'Danh sách nguyên liệu (RBAC: manager/admin only)' })
  @ApiQuery({ name: 'branchId', required: false })
  listNguyenLieu(@Query('branchId') branchId?: string) {
    return this.inventoryService.listNguyenLieu(branchId);
  }

  @Post('import')
  @ApiOperation({ summary: 'Nhập kho NL — tạo phiếu NK + tăng tồn + ghi phiếu CHI finance' })
  importNguyenLieu(@Body() dto: ImportNguyenLieuDto) {
    return this.inventoryService.importNguyenLieu(dto);
  }

  @Post('export')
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
