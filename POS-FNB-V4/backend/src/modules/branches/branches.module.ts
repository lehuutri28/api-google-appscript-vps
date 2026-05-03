import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BranchesController } from './branches.controller';
import { BranchesService } from './branches.service';
import { ApiposBranches } from './entities/apipos-branches.entity';
import { ApiposLicKeys } from '../license/entities/apipos-lic-keys.entity';
import { LicenseKeyGuard } from '../../common/guards/license-key.guard';

/**
 * BranchesModule — Wizard onboarding: tạo/xem chi nhánh quán.
 *
 * Import ApiposLicKeys để LicenseKeyGuard có repository inject.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([ApiposBranches, ApiposLicKeys]),
  ],
  controllers: [BranchesController],
  providers: [BranchesService, LicenseKeyGuard],
})
export class BranchesModule {}
