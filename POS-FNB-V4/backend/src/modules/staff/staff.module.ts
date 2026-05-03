import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ApiposStaff } from './staff.entity';
import { StaffService } from './staff.service';
import { StaffController } from './staff.controller';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ApiposStaff,
      ApiposLicKeys, // LicenseKeyGuard inject LicensekeysRepo
    ]),
  ],
  controllers: [StaffController],
  providers: [StaffService],
  exports: [StaffService],
})
export class StaffModule {}
