import {
  Controller,
  Get,
  Patch,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { AdminJwtGuard } from '../../common/guards/admin-jwt.guard';
import { ListOrdersDto } from './dto/list-orders.dto';
import { AdminJwtPayload } from '../admin/admin.service';

@UseGuards(AdminJwtGuard)
@Controller('v1/admin/orders')
export class OrdersAdminController {
  constructor(private readonly ordersService: OrdersService) {}

  /**
   * GET /v1/admin/orders?status=paid&email=x@y.com&paid_from=...&page=1&limit=20
   */
  @Get()
  async findAll(@Query() query: ListOrdersDto) {
    return this.ordersService.findAll(query);
  }

  /** GET /v1/admin/orders/:id */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.ordersService.findById(id);
  }

  /** PATCH /v1/admin/orders/:id/cancel */
  @Patch(':id/cancel')
  async cancel(
    @Param('id') id: string,
    @Request() req: { user: AdminJwtPayload },
  ) {
    return this.ordersService.adminCancel(id, req.user?.username);
  }
}
