import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { ApiposPosOrders } from '../entities/apipos-pos-orders.entity';
import { ApiposPosOrderItems } from '../entities/apipos-pos-order-items.entity';
import { ApiposPosCustomers } from '../entities/apipos-pos-customers.entity';
import { ApiposLicKeys } from '../../license/entities/apipos-lic-keys.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposPosOrders,
      ApiposPosOrderItems,
      ApiposPosCustomers,
      ApiposLicKeys, // cần cho LicenseKeyGuard
    ]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
