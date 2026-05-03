import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BankWebhooksModule } from '../bank-webhooks/bank-webhooks.module';
import { MailerModule } from '../mailer/mailer.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { CancelExpiredOrdersCron } from './cancel-expired-orders.cron';
import { MarkKeysExpiredCron } from './mark-keys-expired.cron';
import { SepayPollBackupCron } from './sepay-poll-backup.cron';
import { ExpiryReminderCron } from './expiry-reminder.cron';
import { CostRecalcCron } from './cost-recalc.cron';
// Module 9: Cảnh báo cron
import { TaxAlertCron } from './tax-alert.cron';
import { LowStockAlertCron } from './low-stock-alert.cron';
import { ApiposCostRecipeMon } from '../pos/entities/apipos-cost-recipe-mon.entity';
import { ApiposCostMonCache } from '../pos/entities/apipos-cost-mon-cache.entity';
import { ApiposInvNguyenLieu } from '../pos/entities/apipos-inv-nguyen-lieu.entity';
import { PosModule } from '../pos/pos.module'; // CostService từ PosModule
import { TaxModule } from '../tax/tax.module';  // TaxExportService

/**
 * Module tập hợp tất cả cron jobs auto-poskey flow.
 * ScheduleModule.forRoot() được import ở AppModule — không import lại ở đây.
 *
 * Cron schedule:
 *  - CancelExpiredOrdersCron    — mỗi 5 phút
 *  - MarkKeysExpiredCron        — daily 0h05
 *  - SepayPollBackupCron        — mỗi 10 phút
 *  - ExpiryReminderCron         — daily 9h sáng
 *  - CostRecalcCron             — mỗi 30 phút (Module 15)
 *  - TaxAlertCron               — 8:00 hàng ngày (Module 9A)
 *  - LowStockAlertCron          — 20:00 hàng ngày (Module 9B)
 */
@Module({
  imports: [
    BankWebhooksModule,
    MailerModule,
    NotificationsModule,
    PosModule,
    TaxModule,
    TypeOrmModule.forFeature([
      ApiposCostRecipeMon,
      ApiposCostMonCache,
      ApiposInvNguyenLieu,
    ]),
  ],
  providers: [
    CancelExpiredOrdersCron,
    MarkKeysExpiredCron,
    SepayPollBackupCron,
    ExpiryReminderCron,
    CostRecalcCron,
    // Module 9 crons
    TaxAlertCron,
    LowStockAlertCron,
  ],
})
export class CronModule {}
