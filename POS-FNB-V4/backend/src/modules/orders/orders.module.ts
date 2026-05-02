import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ApiposLicOrders } from './entities/apipos-lic-orders.entity';
import { ApiposCustomers } from '../customer/entities/apipos-customers.entity';
import { OrdersService } from './orders.service';
import { OrdersPublicController } from './orders.public.controller';
import { OrdersAdminController } from './orders.admin.controller';
import { OrdersCronService } from './orders.cron.service';
import { PromoCodesModule } from '../promo-codes/promo-codes.module';
import { VietqrModule } from '../vietqr/vietqr.module';
// Batch 4: LicenseModule implement ILicenseIssuer thật — swap stub
import { LicenseModule } from '../license/license.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApiposLicOrders, ApiposCustomers]),
    // JwtModule cho AdminJwtGuard trong OrdersAdminController
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('ADMIN_JWT_SECRET'),
      }),
      inject: [ConfigService],
    }),
    // PromoCodesModule export PromoCodesService
    PromoCodesModule,
    // VietqrModule export VietqrService
    VietqrModule,
    // LicenseModule export LICENSE_ISSUER token — dùng thay stub Batch 2
    LicenseModule,
  ],
  providers: [
    OrdersService,
    OrdersCronService,
    // LICENSE_ISSUER được provide bởi LicenseModule (useExisting LicenseService)
    // KHÔNG cần khai báo lại ở đây
  ],
  controllers: [OrdersPublicController, OrdersAdminController],
  exports: [OrdersService],
})
export class OrdersModule {}
