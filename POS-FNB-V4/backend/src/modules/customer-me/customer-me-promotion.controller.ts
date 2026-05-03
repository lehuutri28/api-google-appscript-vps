import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseUUIDPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiSecurity, ApiParam } from '@nestjs/swagger';
import { LicenseKeyGuard } from '../../common/guards/license-key.guard';
import { CurrentCustomer } from '../../common/decorators/current-customer.decorator';
import { CustomerMePromotionService } from './customer-me-promotion.service';
import { CustomerCreatePromotionDto, CustomerUpdatePromotionDto } from './dto/customer-promotion.dto';

/**
 * Promotion endpoints cho chủ quán — xác thực qua X-License-Key.
 *
 * Base path: /v1/customers/me/promotions
 *
 * Chủ quán tự tạo/sửa/xoá KM của quán mình mà không cần admin JWT.
 */
@ApiTags('Customer Me - Khuyến mãi')
@ApiSecurity('license-key')
@UseGuards(LicenseKeyGuard)
@Controller('customers/me/promotions')
export class CustomerMePromotionController {
  constructor(private readonly promoService: CustomerMePromotionService) {}

  /**
   * GET /v1/customers/me/promotions — danh sách KM của quán
   */
  @Get()
  @ApiOperation({ summary: 'Danh sách KM của quán (Apps Script via LicenseKey)' })
  listPromotions(@CurrentCustomer() customerId: string) {
    return this.promoService.listPromotions(customerId);
  }

  /**
   * POST /v1/customers/me/promotions — tạo KM mới
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Tạo khuyến mãi mới cho quán (Apps Script via LicenseKey)' })
  createPromotion(
    @Body() dto: CustomerCreatePromotionDto,
    @CurrentCustomer() customerId: string,
  ) {
    return this.promoService.createPromotion(dto, customerId);
  }

  /**
   * PATCH /v1/customers/me/promotions/:id — sửa KM
   */
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cập nhật khuyến mãi' })
  @ApiParam({ name: 'id', description: 'UUID khuyến mãi' })
  updatePromotion(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CustomerUpdatePromotionDto,
    @CurrentCustomer() customerId: string,
  ) {
    return this.promoService.updatePromotion(id, dto, customerId);
  }

  /**
   * DELETE /v1/customers/me/promotions/:id — soft delete (set EXPIRED)
   */
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xoá (soft) khuyến mãi' })
  @ApiParam({ name: 'id', description: 'UUID khuyến mãi' })
  deletePromotion(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentCustomer() customerId: string,
  ) {
    return this.promoService.deletePromotion(id, customerId);
  }
}
