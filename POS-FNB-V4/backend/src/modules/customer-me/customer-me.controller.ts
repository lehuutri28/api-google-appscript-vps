import {
  Controller,
  Get,
  Patch,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LicenseKeyGuard } from '../../common/guards/license-key.guard';
import { CurrentCustomer } from '../../common/decorators/current-customer.decorator';
import { CustomerMeService } from './customer-me.service';
import { UpdateCustomerMeDto } from './dto/update-customer-me.dto';
import { UpdateIndustryDto } from './dto/update-industry.dto';

/**
 * Endpoint cho chủ quán tự cập nhật thông tin quán via Apps Script Wizard.
 * Xác thực qua header X-License-Key (không dùng JWT admin).
 *
 * Base path: /v1/customers/me (globalPrefix v1 đã set trong main.ts)
 */
@UseGuards(LicenseKeyGuard)
@Controller('customers/me')
export class CustomerMeController {
  constructor(private readonly customerMeService: CustomerMeService) {}

  /** GET /v1/customers/me — thông tin quán hiện tại */
  @Get()
  async getMe(@CurrentCustomer() customerId: string) {
    return this.customerMeService.getMe(customerId);
  }

  /**
   * PATCH /v1/customers/me
   * Body: { ten_quan?, sdt?, zalo?, dia_chi? }
   */
  @Patch()
  @HttpCode(HttpStatus.OK)
  async updateMe(
    @CurrentCustomer() customerId: string,
    @Body() dto: UpdateCustomerMeDto,
  ) {
    return this.customerMeService.updateMe(customerId, dto);
  }

  /**
   * PATCH /v1/customers/me/industry
   * Body: { industry_code: 'I'|'II'|'III'|'IV'|'V' }
   */
  @Patch('industry')
  @HttpCode(HttpStatus.OK)
  async updateIndustry(
    @CurrentCustomer() customerId: string,
    @Body() dto: UpdateIndustryDto,
  ) {
    return this.customerMeService.updateIndustry(customerId, dto);
  }
}
