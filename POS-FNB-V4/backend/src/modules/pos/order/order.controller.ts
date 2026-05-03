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
  Res,
  Header,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { Response } from 'express';
import { OrderService } from './order.service';
import {
  CreateOrderDto,
  CancelOrderDto,
  SplitPaymentDto,
  ApplyDiscountDto,
  OrderFiltersDto,
} from './order.dto';
import { PrintBillService } from './print-bill.service';

@ApiTags('POS - Đơn hàng')
@Controller('pos/orders')
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly printBillService: PrintBillService,
  ) {}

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

  /**
   * Module 11 — In hóa đơn 80mm thermal.
   * Trả về text/html — browser hoặc GAS mở printBill(orderId) → Cmd+P in.
   *
   * Query params (tuỳ chọn):
   *   shop_name — tên cửa hàng hiển thị trên bill
   *   shop_addr — địa chỉ
   *   shop_phone — SĐT
   */
  @Get(':id/print')
  @Header('Content-Type', 'text/html; charset=utf-8')
  @ApiOperation({
    summary: 'Render HTML hóa đơn 80mm thermal — in trực tiếp',
  })
  @ApiQuery({ name: 'shop_name', required: false })
  @ApiQuery({ name: 'shop_addr', required: false })
  @ApiQuery({ name: 'shop_phone', required: false })
  async printBill(
    @Param('id', ParseUUIDPipe) id: string,
    @Query('shop_name') shopName?: string,
    @Query('shop_addr') shopAddr?: string,
    @Query('shop_phone') shopPhone?: string,
    @Res() res?: Response,
  ) {
    const html = await this.printBillService.renderHtml(
      id,
      shopName,
      shopAddr,
      shopPhone,
    );
    res!.send(html);
  }
}
