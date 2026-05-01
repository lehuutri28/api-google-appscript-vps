import {
  Controller,
  Get,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ErpJwtGuard } from './guards/erp-jwt.guard';
import { ErpService } from './erp.service';
import {
  ErpCustomerQueryDto,
  ErpTaxStatsQueryDto,
  ErpOrdersAggregateQueryDto,
  ErpInactiveCustomersQueryDto,
  ErpHeavyUsersQueryDto,
  ErpExpenseTrendQueryDto,
} from './dto/erp.dto';

/**
 * ERP Analytics — endpoints cho ERP nội bộ Wecha truy vấn.
 * Auth: Bearer token với scope erp:read (JWT hoặc long-lived api_token_hash).
 */
@ApiTags('ERP Analytics (internal)')
@ApiBearerAuth('admin-jwt')
@UseGuards(ErpJwtGuard)
@Controller('v1/erp')
export class ErpController {
  constructor(private readonly erpService: ErpService) {}

  @Get('customers')
  @ApiOperation({ summary: 'List khách POS-FNB đăng ký + status license' })
  customers(@Query() q: ErpCustomerQueryDto) {
    return this.erpService.listCustomers(q);
  }

  @Get('tax-stats')
  @ApiOperation({ summary: 'Thống kê thuế: DT chịu thuế, thuế ước tính (monthly/quarterly)' })
  taxStats(@Query() q: ErpTaxStatsQueryDto) {
    return this.erpService.taxStats(q);
  }

  @Get('orders-aggregate')
  @ApiOperation({ summary: 'Tổng đơn theo chi nhánh + doanh thu' })
  ordersAggregate(@Query() q: ErpOrdersAggregateQueryDto) {
    return this.erpService.ordersAggregate(q);
  }

  @Get('inactive-customers')
  @ApiOperation({ summary: 'KH POS inactive > N ngày — để gọi điện chăm sóc' })
  inactiveCustomers(@Query() q: ErpInactiveCustomersQueryDto) {
    return this.erpService.inactiveCustomers(q);
  }

  @Get('heavy-users')
  @ApiOperation({ summary: 'Top N KH chi cao nhất — đề xuất upsell trà Wecha' })
  heavyUsers(@Query() q: ErpHeavyUsersQueryDto) {
    return this.erpService.heavyUsers(q);
  }

  @Get('expense-trend')
  @ApiOperation({ summary: 'Xu hướng chi tiêu theo tháng/ngành' })
  expenseTrend(@Query() q: ErpExpenseTrendQueryDto) {
    return this.erpService.expenseTrend(q);
  }
}
