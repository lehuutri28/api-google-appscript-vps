import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { LicenseController } from './license.controller';
import { LicenseService } from './license.service';
import { ApiposLicKeys } from './entities/apipos-lic-keys.entity';
import { ApiposLicSheetBindings } from './entities/apipos-lic-sheet-bindings.entity';
import { ApiposLicApiCallLogs } from './entities/apipos-lic-api-call-logs.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApiposLicKeys, ApiposLicSheetBindings, ApiposLicApiCallLogs]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('ADMIN_JWT_SECRET'),
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [LicenseController],
  providers: [LicenseService],
  exports: [LicenseService, TypeOrmModule],
})
export class LicenseModule {}
