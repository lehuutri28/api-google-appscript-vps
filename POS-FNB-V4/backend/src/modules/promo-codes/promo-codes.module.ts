import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ApiposPromoCodes } from './entities/apipos-promo-codes.entity';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';
import { PromoCodesService } from './promo-codes.service';
import { PromoCodesAdminController } from './promo-codes.admin.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApiposPromoCodes, ApiposLicOrders]),
    // JwtModule cho AdminJwtGuard
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('ADMIN_JWT_SECRET'),
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [PromoCodesService],
  controllers: [PromoCodesAdminController],
  exports: [PromoCodesService],
})
export class PromoCodesModule {}
