import {
  Controller,
  Get,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiSecurity, ApiQuery } from '@nestjs/swagger';
import { Request } from 'express';
import { DashboardService } from './dashboard.service';
import { LicenseKeyGuard } from '../../../common/guards/license-key.guard';
import { ApiposLicKeys } from '../../license/entities/apipos-lic-keys.entity';

type LicRequest = Request & { license?: ApiposLicKeys; customerId?: string };

@ApiTags('POS - Dashboard')
@Controller('pos/dashboard')
@UseGuards(LicenseKeyGuard)
@ApiSecurity('license-key')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  /**
   * GET /v1/pos/dashboard/today
   * KPI hôm nay: tổng đơn, tổng tiền, giảm giá, khách mới, huỷ, top5, chart 24h
   */
  @Get('today')
  @ApiOperation({ summary: 'KPI hôm nay' })
  @ApiQuery({ name: 'branchId', required: false })
  today(
    @Req() req: LicRequest,
    @Query('branchId') branchId?: string,
  ) {
    return this.dashboardService.getDashboardKpi(
      req.customerId ?? '',
      'today',
      branchId,
    );
  }

  /**
   * GET /v1/pos/dashboard/week
   * KPI 7 ngày gần nhất
   */
  @Get('week')
  @ApiOperation({ summary: 'KPI 7 ngày' })
  @ApiQuery({ name: 'branchId', required: false })
  week(
    @Req() req: LicRequest,
    @Query('branchId') branchId?: string,
  ) {
    return this.dashboardService.getDashboardKpi(
      req.customerId ?? '',
      'week',
      branchId,
    );
  }

  /**
   * GET /v1/pos/dashboard/month
   * KPI tháng hiện tại
   */
  @Get('month')
  @ApiOperation({ summary: 'KPI tháng này' })
  @ApiQuery({ name: 'branchId', required: false })
  month(
    @Req() req: LicRequest,
    @Query('branchId') branchId?: string,
  ) {
    return this.dashboardService.getDashboardKpi(
      req.customerId ?? '',
      'month',
      branchId,
    );
  }

  /**
   * GET /v1/pos/dashboard/top-customers?limit=10&period=month
   */
  @Get('top-customers')
  @ApiOperation({ summary: 'Top khách hàng theo chi tiêu' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'period', required: false, description: 'today|week|month' })
  @ApiQuery({ name: 'branchId', required: false })
  topCustomers(
    @Req() req: LicRequest,
    @Query('limit') limit?: string,
    @Query('period') period = 'month',
    @Query('branchId') branchId?: string,
  ) {
    return this.dashboardService.getTopCustomers(
      req.customerId ?? '',
      period,
      branchId,
      limit ? parseInt(limit, 10) : 10,
    );
  }

  /**
   * GET /v1/pos/dashboard/revenue-by-hour?period=today|week|month
   */
  @Get('revenue-by-hour')
  @ApiOperation({ summary: 'Doanh thu phân bổ theo giờ trong ngày (0-23)' })
  @ApiQuery({ name: 'period', required: false, description: 'today|week|month' })
  @ApiQuery({ name: 'branchId', required: false })
  revenueByHour(
    @Req() req: LicRequest,
    @Query('period') period = 'today',
    @Query('branchId') branchId?: string,
  ) {
    return this.dashboardService.getRevenueByHour(
      req.customerId ?? '',
      period,
      branchId,
    );
  }
}
