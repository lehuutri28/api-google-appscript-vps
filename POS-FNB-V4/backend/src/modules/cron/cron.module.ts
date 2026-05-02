import { Module } from '@nestjs/common';
import { BankWebhooksModule } from '../bank-webhooks/bank-webhooks.module';
import { MailerModule } from '../mailer/mailer.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { CancelExpiredOrdersCron } from './cancel-expired-orders.cron';
import { MarkKeysExpiredCron } from './mark-keys-expired.cron';
import { SepayPollBackupCron } from './sepay-poll-backup.cron';
import { ExpiryReminderCron } from './expiry-reminder.cron';

/**
 * Module tập hợp tất cả cron jobs auto-poskey flow.
 * ScheduleModule.forRoot() được import ở AppModule — không import lại ở đây.
 *
 * Cron schedule:
 *  - CancelExpiredOrdersCron    — mỗi 5 phút
 *  - MarkKeysExpiredCron        — daily 0h05
 *  - SepayPollBackupCron        — mỗi 10 phút
 *  - ExpiryReminderCron         — daily 9h sáng
 */
@Module({
  imports: [BankWebhooksModule, MailerModule, NotificationsModule],
  providers: [
    CancelExpiredOrdersCron,
    MarkKeysExpiredCron,
    SepayPollBackupCron,
    ExpiryReminderCron,
  ],
})
export class CronModule {}
