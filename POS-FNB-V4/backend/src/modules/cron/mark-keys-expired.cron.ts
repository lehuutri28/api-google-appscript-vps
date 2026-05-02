import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { NotificationsService } from '../notifications/notifications.service';

/**
 * Cron daily 0h05 — mark apipos_lic_keys active=false khi expire_date < now().
 * Chỉ áp dụng duration_type='time_limited'. Lifetime key không bao giờ expire.
 */
@Injectable()
export class MarkKeysExpiredCron {
  private readonly logger = new Logger(MarkKeysExpiredCron.name);

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly notifications: NotificationsService,
  ) {}

  @Cron('5 0 * * *')
  async run(): Promise<void> {
    try {
      // Mark keys expired + lấy IDs để audit
      const expired = await this.dataSource.query<{ id: string; license_key: string }[]>(
        `UPDATE apipos_lic_keys
         SET active=false, updated_at=now()
         WHERE expire_date < now()
           AND active=true
           AND duration_type='time_limited'
         RETURNING id, license_key`,
      );

      const count = expired?.length ?? 0;

      if (count === 0) {
        this.logger.debug('[MarkKeysExpired] No keys to expire today');
        return;
      }

      this.logger.log(`[MarkKeysExpired] Marked ${count} keys as expired`);

      // Batch insert audit log
      if (expired.length > 0) {
        const values = expired
          .map(
            (k) =>
              `('key', '${k.id}', 'expired', 'system', '{"reason":"expire_date_passed"}')`,
          )
          .join(',');
        await this.dataSource.query(
          `INSERT INTO apipos_pos_audit (entity, entity_id, action, actor, payload) VALUES ${values}`,
        );
      }

      void this.notifications.notifyAdminKeysExpired(count).catch((err) =>
        this.logger.error('[MarkKeysExpired] notify error:', err),
      );
    } catch (err) {
      this.logger.error('[MarkKeysExpired] Cron error:', err);
    }
  }
}
