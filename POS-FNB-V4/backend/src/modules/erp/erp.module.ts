import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ErpController } from './erp.controller';
import { ErpService } from './erp.service';
import { ErpJwtGuard } from './guards/erp-jwt.guard';
import { ApiposAdminUsers } from '../admin/entities/apipos-admin-users.entity';
import { ApiposCustomers } from '../customer/entities/apipos-customers.entity';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';
import { ApiposFinanceThuChi } from '../finance/entities/apipos-finance-thuchi.entity';
import { ApiposPosOrders } from '../pos/entities/apipos-pos-orders.entity';
import { ApiposPosCustomers } from '../pos/entities/apipos-pos-customers.entity';
import { ApiTokenController } from './api-token.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposAdminUsers,
      ApiposCustomers,
      ApiposLicKeys,
      ApiposFinanceThuChi,
      ApiposPosOrders,
      ApiposPosCustomers,
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('ADMIN_JWT_SECRET'),
        signOptions: { expiresIn: '8h' },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [ErpController, ApiTokenController],
  providers: [ErpService, ErpJwtGuard],
  exports: [ErpService],
})
export class ErpModule {}
