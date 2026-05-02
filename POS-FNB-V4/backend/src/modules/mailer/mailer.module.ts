import { Module } from '@nestjs/common';
import { MailerService } from './mailer.service';

/**
 * Module gửi email qua SMTP (nodemailer).
 *
 * Deps cần cài: pnpm add nodemailer @types/nodemailer
 * (worker Batch 3 thông báo — orchestrator chạy sau khi deploy)
 */
@Module({
  providers: [MailerService],
  exports: [MailerService],
})
export class MailerModule {}
