import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LicenseController } from './license.controller';
import { LicensePublicController } from './license.public.controller';
import { LicenseService } from './license.service';
import { ApiposLicKeys } from './entities/apipos-lic-keys.entity';
import { ApiposLicSheetBindings } from './entities/apipos-lic-sheet-bindings.entity';
import { ApiposLicApiCallLogs } from './entities/apipos-lic-api-call-logs.entity';
import { ApiposLicOrders } from '../orders/entities/apipos-lic-orders.entity';
import { ApiposCustomers } from '../customer/entities/apipos-customers.entity';
import { LICENSE_ISSUER } from '../../common/interfaces/license-issuer.interface';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposLicKeys,
      ApiposLicSheetBindings,
      ApiposLicApiCallLogs,
      // Cần để issueFromOrder: đọc orders + upsert customers trong transaction
      ApiposLicOrders,
      ApiposCustomers,
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('ADMIN_JWT_SECRET'),
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [LicenseController, LicensePublicController],
  providers: [
    LicenseService,
    // Đăng ký LicenseService làm provider cho token LICENSE_ISSUER
    // OrdersModule sẽ import LicenseModule và inject qua token này
    {
      provide: LICENSE_ISSUER,
      useExisting: LicenseService,
    },
  ],
  exports: [LicenseService, LICENSE_ISSUER],
})
export class LicenseModule {}
