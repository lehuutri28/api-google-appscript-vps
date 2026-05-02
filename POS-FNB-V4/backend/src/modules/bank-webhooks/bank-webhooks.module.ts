import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BankWebhooksController } from './bank-webhooks.controller';
import { SepayService } from './sepay.service';
import { SepayPollService } from './sepay-poll.service';
import { ApiposBankTransactions } from './entities/apipos-bank-transactions.entity';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';
import { ApiposPosAudit } from '../orders/entities/apipos-pos-audit.entity';
import { VietqrModule } from '../vietqr/vietqr.module';
import { MailerModule } from '../mailer/mailer.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { LicenseModule } from '../license/license.module';

/**
 * Module xử lý webhook ngân hàng (Sepay, Casso placeholder).
 *
 * LICENSE_ISSUER provider KHÔNG định nghĩa ở đây — được provide từ LicenseModule (Batch 4).
 * App module sẽ import LicenseModule trước BankWebhooksModule để ensure provider available.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposBankTransactions,
      ApiposLicOrders,
      ApiposPosAudit,
    ]),
    VietqrModule,
    MailerModule,
    NotificationsModule,
    LicenseModule, // provide LICENSE_ISSUER token cho SepayService
  ],
  controllers: [BankWebhooksController],
  providers: [SepayService, SepayPollService],
  exports: [SepayService, SepayPollService],
})
export class BankWebhooksModule {}
