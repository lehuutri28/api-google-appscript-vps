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
import { ApiposCostRecipeMon } from '../pos/entities/apipos-cost-recipe-mon.entity';
import { ApiposCostMonCache } from '../pos/entities/apipos-cost-mon-cache.entity';
import { PosModule } from '../pos/pos.module'; // CostService từ PosModule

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
 */
@Module({
  imports: [
    BankWebhooksModule,
    MailerModule,
    NotificationsModule,
    PosModule,
    TypeOrmModule.forFeature([ApiposCostRecipeMon, ApiposCostMonCache]),
  ],
  providers: [
    CancelExpiredOrdersCron,
    MarkKeysExpiredCron,
    SepayPollBackupCron,
    ExpiryReminderCron,
    CostRecalcCron,
  ],
})
export class CronModule {}
