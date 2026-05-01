import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
  ParseUUIDPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { OrderService } from './order.service';
import {
  CreateOrderDto,
  CancelOrderDto,
  SplitPaymentDto,
  ApplyDiscountDto,
  OrderFiltersDto,
} from './order.dto';

@ApiTags('POS - Đơn hàng')
@Controller('v1/pos/orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @ApiOperation({ summary: 'Tạo đơn POS mới — tự trừ kho, tích điểm, ghi finance' })
  @ApiResponse({ status: 201, description: 'Đơn tạo thành công' })
  createOrder(@Body() dto: CreateOrderDto) {
    return this.orderService.createOrder(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Danh sách đơn hàng với filter + phân trang' })
  listOrders(@Query() filters: OrderFiltersDto) {
    return this.orderService.listOrders(filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Chi tiết đơn hàng bao gồm items, options, payments' })
  getOrderDetail(@Param('id', ParseUUIDPipe) id: string) {
    return this.orderService.getOrderDetail(id);
  }

  @Patch(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Huỷ đơn — hoàn kho + rollback finance' })
  cancelOrder(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CancelOrderDto,
  ) {
    return this.orderService.cancelOrder(id, dto);
  }

  @Post(':id/split-payment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Chia/bổ sung phương thức thanh toán' })
  splitPayment(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SplitPaymentDto,
  ) {
    return this.orderService.splitPayment(id, dto);
  }

  @Patch(':id/discount')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Áp giảm giá thủ công (quản lý)' })
  applyDiscountManual(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ApplyDiscountDto,
  ) {
    return this.orderService.applyDiscountManual(id, dto);
  }
}
