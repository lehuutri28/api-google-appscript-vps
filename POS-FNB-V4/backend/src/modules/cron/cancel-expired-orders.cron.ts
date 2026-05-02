import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { NotificationsService } from '../notifications/notifications.service';

/**
 * Cron mỗi 5 phút — cancel order pending quá TTL (expires_at < now()).
 * Idempotent: UPDATE ... WHERE status='pending' AND expires_at < now()
 */
@Injectable()
export class CancelExpiredOrdersCron {
  private readonly logger = new Logger(CancelExpiredOrdersCron.name);

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly notifications: NotificationsService,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async run(): Promise<void> {
    try {
      const result = await this.dataSource.query<{ count: string }[]>(
        `WITH cancelled AS (
           UPDATE apipos_lic_orders
           SET status='cancelled', updated_at=now()
           WHERE status='pending' AND expires_at < now()
           RETURNING id
         )
         SELECT COUNT(*)::text AS count FROM cancelled`,
      );

      const count = parseInt(result?.[0]?.count ?? '0', 10);

      if (count > 0) {
        this.logger.log(`[CancelExpiredOrders] Cancelled ${count} expired pending orders`);

        // Batch insert audit log
        await this.dataSource.query(
          `INSERT INTO apipos_pos_audit (entity, entity_id, action, actor, payload)
           SELECT 'order', id, 'cancelled', 'system', '{"reason":"order_ttl_expired"}'
           FROM apipos_lic_orders
           WHERE status='cancelled' AND updated_at > now() - interval '1 minute'`,
        );

        void this.notifications.notifyAdminOrderExpired(count).catch((err) =>
          this.logger.error('[CancelExpiredOrders] notify error:', err),
        );
      }
    } catch (err) {
      this.logger.error('[CancelExpiredOrders] Cron error:', err);
    }
  }
}
