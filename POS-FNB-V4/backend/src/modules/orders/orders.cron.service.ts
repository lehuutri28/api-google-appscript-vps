import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OrdersService } from './orders.service';

@Injectable()
export class OrdersCronService {
  private readonly logger = new Logger(OrdersCronService.name);

  constructor(private readonly ordersService: OrdersService) {}

  /**
   * Mỗi 5 phút: cancel các đơn pending đã hết hạn 24h.
   * Idempotent — chạy lại nhiều lần không hại.
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async cancelExpiredOrders(): Promise<void> {
    try {
      const count = await this.ordersService.cancelExpired();
      if (count > 0) {
        this.logger.log(`Đã hủy ${count} đơn hàng quá hạn`);
      }
    } catch (err) {
      this.logger.error('cancelExpiredOrders cron failed:', err);
    }
  }
}
