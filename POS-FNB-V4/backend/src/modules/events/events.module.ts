import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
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
    // JwtModule cần thiết cho AdminJwtGuard ở WebhookController
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        secret: cfg.get<string>('ADMIN_JWT_SECRET') || cfg.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: cfg.get<string>('JWT_EXPIRES_IN') || '15m' },
      }),
    }),
  ],
  providers: [EventsService, EventsCronService],
  controllers: [WebhookController],
  exports: [EventsService, TypeOrmModule],
})
export class EventsModule {}
