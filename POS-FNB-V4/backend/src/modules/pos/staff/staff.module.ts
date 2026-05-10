import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { StaffController } from './staff.controller';
import { StaffService } from './staff.service';
import { ApiposPosStaff } from '../entities/apipos-pos-staff.entity';
import { CommonServicesModule } from '../../../common/services/common-services.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ApiposPosStaff]),
    ConfigModule,
    CommonServicesModule, // NonceService cho HmacGuard
  ],
  controllers: [StaffController],
  providers: [StaffService],
  exports: [StaffService],
})
export class StaffModule {}
