import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { LicenseKeyGuard } from '../../common/guards/license-key.guard';
import { CurrentCustomer } from '../../common/decorators/current-customer.decorator';
import { BranchesService } from './branches.service';
import { CreateBranchDto } from './dto/create-branch.dto';

/**
 * Branches controller — Wizard tạo/xem chi nhánh quán.
 * Xác thực qua header X-License-Key.
 *
 * Path: /v1/admin/branches (globalPrefix v1 set ở main.ts)
 */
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
}
