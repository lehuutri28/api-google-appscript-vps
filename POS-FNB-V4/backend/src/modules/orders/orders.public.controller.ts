import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { VietqrService } from '../vietqr/vietqr.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { ApplyPromoDto } from './dto/apply-promo.dto';

/**
 * Public endpoints — KHÔNG yêu cầu auth.
 * Landing page / Apps Script gọi trực tiếp.
 */
@Controller('v1/public/orders')
export class OrdersPublicController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly vietqrService: VietqrService,
  ) {}

  /**
   * POST /v1/public/orders
   * Form đăng ký bước 1+2: nhập thông tin + chọn gói → tạo đơn hàng.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createOrder(@Body() dto: CreateOrderDto) {
    return this.ordersService.createOrder(dto);
  }

  /**
   * POST /v1/public/orders/:token/promo
   * Bước 3: khách nhập mã KM → verify + áp dụng.
   * Nếu mã free_* → trả về order đã paid + pos_key ngay.
   */
  @Post(':token/promo')
  @HttpCode(HttpStatus.OK)
  async applyPromo(
    @Param('token') token: string,
    @Body() dto: ApplyPromoDto,
  ) {
    return this.ordersService.applyPromo(token, dto);
  }

  /**
   * GET /v1/public/orders/:token/status
   * Polling mỗi 3s để kiểm tra đơn đã được xác nhận thanh toán chưa.
   * Trả pos_key + sheet_url khi status='paid'.
   */
  @Get(':token/status')
  async getStatus(@Param('token') token: string) {
    return this.ordersService.getStatus(token);
  }

  /**
   * GET /v1/public/orders/:token/qr
   * Sinh QR VietQR cho đơn hàng — frontend render ảnh.
   */
  @Get(':token/qr')
  async getQr(@Param('token') token: string) {
    const order = await this.ordersService.findByToken(token);
    if (order.status !== 'pending') {
      return { message: 'Đơn hàng không cần thanh toán', status: order.status };
    }
    return this.vietqrService.generateQrUrl(order);
  }
}
