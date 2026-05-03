import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Query,
  Param,
  ParseUUIDPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiSecurity, ApiParam } from '@nestjs/swagger';
import { LicenseKeyGuard } from '../../common/guards/license-key.guard';
import { CurrentCustomer } from '../../common/decorators/current-customer.decorator';
import { CustomerMeFinanceService } from './customer-me-finance.service';
import { CustomerCreateThuChiDto, CustomerThuChiQueryDto } from './dto/customer-finance.dto';

/**
 * Finance endpoints cho chủ quán — xác thực qua X-License-Key.
 *
 * Base path: /v1/customers/me/finance/*
 *
 * Tách biệt khỏi FinanceController (AdminJwtGuard) để Apps Script gọi được
 * mà không cần đăng nhập admin.
 */
@ApiTags('Customer Me - Thu Chi')
@ApiSecurity('license-key')
@UseGuards(LicenseKeyGuard)
@Controller('customers/me/finance')
export class CustomerMeFinanceController {
  constructor(private readonly financeService: CustomerMeFinanceService) {}

  /**
   * POST /v1/customers/me/finance/thuchi
   * Tạo phiếu thu/chi nhanh từ Apps Script
   */
  @Post('thuchi')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo phiếu thu/chi nhanh (Apps Script via LicenseKey)' })
  createThuChi(
    @Body() dto: CustomerCreateThuChiDto,
    @CurrentCustomer() customerId: string,
  ) {
    return this.financeService.createThuChi(dto, customerId);
  }

  /**
   * GET /v1/customers/me/finance/thuchi
   * Lấy danh sách phiếu thu/chi với filter
   */
  @Get('thuchi')
  @ApiOperation({ summary: 'Danh sách phiếu thu/chi (Apps Script via LicenseKey)' })
  listThuChi(@Query() q: CustomerThuChiQueryDto) {
    return this.financeService.listThuChi(q);
  }

  /**
   * DELETE /v1/customers/me/finance/thuchi/:id
   * Xoá phiếu thu/chi thủ công (không được xoá phiếu từ POS)
   */
  @Delete('thuchi/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xoá phiếu thu/chi thủ công' })
  @ApiParam({ name: 'id', description: 'UUID phiếu' })
  deleteThuChi(@Param('id', ParseUUIDPipe) id: string) {
    return this.financeService.deleteThuChi(id);
  }

  /**
   * GET /v1/customers/me/finance/categories
   * Danh mục thu/chi — dùng để populate dropdown form
   */
  @Get('categories')
  @ApiOperation({ summary: 'Danh mục thu/chi (dropdown)' })
  getCategories() {
    return this.financeService.getCategories();
  }

  /**
   * GET /v1/customers/me/finance/so-quy
   * Tóm tắt sổ quỹ hôm nay (tổng thu, chi, còn lại)
   */
  @Get('so-quy')
  @ApiOperation({ summary: 'Tóm tắt sổ quỹ hôm nay' })
  getSoQuy() {
    return this.financeService.getSoQuy();
  }
}
