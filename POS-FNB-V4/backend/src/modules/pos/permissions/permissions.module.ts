import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { PermissionsController } from './permissions.controller';
import { PermissionsService } from './permissions.service';
import { ApiposPosPermission } from '../entities/apipos-pos-permission.entity';
import { ApiposPosRolePermission } from '../entities/apipos-pos-role-permission.entity';
import { ApiposPosUserOverride } from '../entities/apipos-pos-user-override.entity';
import { ApiposPosStaff } from '../entities/apipos-pos-staff.entity';
import { CommonServicesModule } from '../../../common/services/common-services.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposPosPermission,
      ApiposPosRolePermission,
      ApiposPosUserOverride,
      ApiposPosStaff,
    ]),
    ConfigModule,
    CommonServicesModule, // NonceService cho HmacGuard
  ],
  controllers: [PermissionsController],
  providers: [PermissionsService],
  exports: [PermissionsService],
})
export class PermissionsModule {}
