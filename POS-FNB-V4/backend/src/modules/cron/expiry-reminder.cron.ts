import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { MailerService } from '../mailer/mailer.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';

/** Row kết quả query key sắp hết hạn */
interface ExpiringKeyRow {
  id: string;
  license_key: string;
  expire_date: Date;
  customer_email: string;
  customer_shop: string;
  days_left: number;
}

/**
 * Cron daily 9h sáng — gửi email nhắc gia hạn cho key sắp hết hạn 7/3/1 ngày.
 * Chỉ xử lý key active=true, duration_type='time_limited'.
 */
@Injectable()
export class ExpiryReminderCron {
  private readonly logger = new Logger(ExpiryReminderCron.name);

  constructor(
    @InjectDataSource() private readonly dataSource: DataSource,
    private readonly mailerService: MailerService,
    private readonly notifications: NotificationsService,
  ) {}

  @Cron('0 9 * * *')
  async run(): Promise<void> {
    try {
      // Lookup keys sắp hết hạn trong 1-7 ngày tới
      // Join với customers để lấy email
      const expiringKeys = await this.dataSource.query<ExpiringKeyRow[]>(
        `SELECT
           k.id,
           k.license_key,
           k.expire_date,
           COALESCE(c.email, '') AS customer_email,
           COALESCE(c.business_name, '') AS customer_shop,
           CEIL(EXTRACT(EPOCH FROM (k.expire_date - now())) / 86400)::int AS days_left
         FROM apipos_lic_keys k
         LEFT JOIN apipos_customers c ON c.id = k.customer_id
         WHERE k.active = true
           AND k.duration_type = 'time_limited'
           AND k.expire_date BETWEEN now() + interval '1 day' AND now() + interval '7 days'
         ORDER BY k.expire_date ASC`,
      );

      if (!expiringKeys || expiringKeys.length === 0) {
        this.logger.debug('[ExpiryReminder] No expiring keys today');
        return;
      }

      this.logger.log(
        `[ExpiryReminder] Found ${expiringKeys.length} keys expiring soon`,
      );

      let sentCount = 0;

      for (const row of expiringKeys) {
        if (!row.customer_email) {
          this.logger.warn(
            `[ExpiryReminder] Key ${row.id} has no customer email — skip`,
          );
          continue;
        }

        // Chỉ gửi nhắc vào mốc 7, 3, 1 ngày
        if (![7, 3, 1].includes(row.days_left)) {
          continue;
        }

        // Tạo partial ApiposLicKeys object đủ để gửi mail
        // customer.businessName — tên quán từ ApiposCustomers (field business_name)
        const licKeyPartial = {
          id: row.id,
          licenseKey: row.license_key,
          expireDate: new Date(row.expire_date),
          customer: { businessName: row.customer_shop } as any,
        } as ApiposLicKeys;

        try {
          await this.mailerService.sendExpiryReminder(
            licKeyPartial,
            row.customer_email,
            row.days_left,
          );
          sentCount++;
          this.logger.log(
            `[ExpiryReminder] Sent reminder to ${row.customer_email} — ${row.days_left} days left`,
          );
        } catch (err) {
          this.logger.error(
            `[ExpiryReminder] Failed to send to ${row.customer_email}:`,
            err,
          );
        }
      }

      if (sentCount > 0) {
        void this.notifications.notifyAdminExpiryReminderSent(sentCount).catch(
          (err) => this.logger.error('[ExpiryReminder] notify error:', err),
        );
      }
    } catch (err) {
      this.logger.error('[ExpiryReminder] Cron error:', err);
    }
  }
}
