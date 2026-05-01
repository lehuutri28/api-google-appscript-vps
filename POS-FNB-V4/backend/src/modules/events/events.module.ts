import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiposEvents } from './entities/apipos-events.entity';
import { ApiposWebhookEndpoints } from './entities/apipos-webhook-endpoints.entity';
import { EventsService } from './events.service';
import { EventsCronService } from './events.cron.service';
import { WebhookController } from './webhook.controller';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';
import { ApiposPosOrders } from '../pos/entities/apipos-pos-orders.entity';
import { ApiposPosCustomers } from '../pos/entities/apipos-pos-customers.entity';
import { ApiposFinanceThuChi } from '../finance/entities/apipos-finance-thuchi.entity';
import { ApiposFinanceCategories } from '../finance/entities/apipos-finance-categories.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposEvents,
      ApiposWebhookEndpoints,
      ApiposLicKeys,
      ApiposPosOrders,
      ApiposPosCustomers,
      ApiposFinanceThuChi,
      ApiposFinanceCategories,
    ]),
  ],
  providers: [EventsService, EventsCronService],
  controllers: [WebhookController],
  exports: [EventsService, TypeOrmModule],
})
export class EventsModule {}
